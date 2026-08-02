import { cenarioPorId } from '../cenarios/cenarios';
import { useInstantaneo } from '../estado/ligacaoFisica';
import { useLoja } from '../estado/loja';
import { C_LUZ, uaPorDiaParaKmPorSegundo } from '../fisica/constantes';
import { formatarDistancia, formatarDuracao, norma, subtrair } from '../fisica/orbita';
import { estadoDoMundo, kelvinParaCelsius, temperaturaSemSol } from '../fisica/termica';
import type { Instantaneo } from '../fisica/tipos';

export function PainelExplicacao() {
  const cenario = cenarioPorId(useLoja((e) => e.cenarioAtivo));
  const instantaneo = useInstantaneo(5);
  const abrirPainel = useLoja((e) => e.abrirPainel);

  return (
    <div className="painel__conteudo">
      <h2 className="painel__cabecalho">
        <span aria-hidden="true">{cenario.icone}</span> {cenario.nome}
      </h2>

      {instantaneo && <PainelSemSol instantaneo={instantaneo} />}

      <div className="explicacao">
        {cenario.explicacao.map((paragrafo, i) => (
          <p key={i}>{paragrafo}</p>
        ))}
      </div>

      <button className="botao botao--largo" onClick={() => abrirPainel('cenarios')}>
        escolher outro cenário
      </button>
    </div>
  );
}

/**
 * Números em tempo real quando o Sol deixou de existir. Tudo o que aparece aqui
 * é calculado a partir do estado da simulação, não são valores escritos à mão.
 */
function PainelSemSol({ instantaneo }: { instantaneo: Instantaneo }) {
  const sol = instantaneo.corpos.find((c) => c.id === 'sol');
  const terra = instantaneo.corpos.find((c) => c.id === 'terra');
  if (!sol || !terra || sol.ativo || sol.motivo !== 'removido' || sol.desativadoEm === null) {
    return null;
  }

  const distancia = norma(subtrair(terra.posicao, sol.posicao));
  const atraso = distancia / C_LUZ;
  const desdeRemocao = instantaneo.tempo - sol.desativadoEm;
  const chegou = desdeRemocao >= atraso;
  const noEscuroHa = Math.max(0, desdeRemocao - atraso);
  const velocidade = uaPorDiaParaKmPorSegundo(norma(terra.velocidade));
  const { superficie } = temperaturaSemSol(noEscuroHa);
  const celsius = kelvinParaCelsius(superficie);

  return (
    <div className="quadro-vivo">
      {!chegou ? (
        <div className="contagem">
          <span className="contagem__etiqueta">A Terra ainda não sabe</span>
          <strong className="contagem__valor">{formatarDuracao(atraso - desdeRemocao)}</strong>
          <span className="contagem__nota">
            até a última luz e a última atração gravitacional do Sol chegarem cá.
          </span>
        </div>
      ) : (
        <div className="contagem contagem--escura">
          <span className="contagem__etiqueta">No escuro há</span>
          <strong className="contagem__valor">{formatarDuracao(noEscuroHa)}</strong>
        </div>
      )}

      <dl className="grelha-dados">
        <div>
          <dt>Distância ao lugar do Sol</dt>
          <dd>{formatarDistancia(distancia)}</dd>
        </div>
        <div>
          <dt>Velocidade da Terra</dt>
          <dd>{velocidade.toFixed(2)} km/s</dd>
        </div>
        <div>
          <dt>Temperatura à superfície</dt>
          <dd>{celsius.toFixed(1)} °C</dd>
        </div>
        <div>
          <dt>Atraso da notícia</dt>
          <dd>{formatarDuracao(atraso)}</dd>
        </div>
      </dl>

      {chegou && <p className="quadro-vivo__nota">{estadoDoMundo(superficie)}</p>}

      <p className="quadro-vivo__rodape">
        A temperatura vem de um modelo de duas camadas, atmosfera e oceano, com o calor geotérmico
        como piso. Dá as ordens de grandeza certas, não uma previsão exata.
      </p>
    </div>
  );
}
