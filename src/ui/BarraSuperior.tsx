import { cenarioPorId } from '../cenarios/cenarios';
import { useInstantaneo } from '../estado/ligacaoFisica';
import { useLoja } from '../estado/loja';
import { formatarData, formatarDuracao } from '../fisica/orbita';

export function BarraSuperior() {
  const instantaneo = useInstantaneo(6);
  const cenario = cenarioPorId(useLoja((e) => e.cenarioAtivo));

  const desvio = instantaneo?.desvioEnergia ?? 0;
  const qualidade = desvio < 1e-6 ? 'boa' : desvio < 1e-3 ? 'media' : 'ma';

  return (
    <header className="barra-superior">
      <div className="barra-superior__titulo">
        <span className="marca">Sistema Solar</span>
        <span className="cenario-atual">
          <span aria-hidden="true">{cenario.icone}</span> {cenario.nome}
        </span>
      </div>

      <div className="barra-superior__dados">
        <div className="dado">
          <span className="dado__etiqueta">Data simulada</span>
          <strong>{instantaneo ? formatarData(instantaneo.tempo) : '—'}</strong>
        </div>
        <div className="dado">
          <span className="dado__etiqueta">Decorrido</span>
          <strong>{instantaneo ? formatarDuracao(instantaneo.tempo) : '—'}</strong>
        </div>
        <div className="dado dado--compacto">
          <span className="dado__etiqueta">Energia</span>
          <strong className={`selo selo--${qualidade}`} title="Desvio da conservação de energia. Quanto menor, mais fiáveis são as órbitas.">
            {desvio < 1e-12 ? '0' : desvio.toExponential(1)}
          </strong>
        </div>
        {instantaneo?.precisaoReduzida && (
          <div className="aviso" title="A velocidade escolhida obriga a passos de integração maiores. As órbitas rápidas, como a da Lua, perdem exatidão.">
            precisão reduzida
          </div>
        )}
      </div>
    </header>
  );
}
