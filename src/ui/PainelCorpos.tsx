import { useDefinicoes, useInstantaneo } from '../estado/ligacaoFisica';
import { useLoja } from '../estado/loja';
import { MASSA_SOLAR_KG, uaPorDiaParaKmPorSegundo } from '../fisica/constantes';
import {
  elementosOrbitais,
  formatarDistancia,
  formatarDuracao,
  norma,
  subtrair,
} from '../fisica/orbita';
import { kelvinParaCelsius, temperaturaEquilibrio } from '../fisica/termica';
import type { DefinicaoCorpo, EstadoCorpo, Instantaneo } from '../fisica/tipos';

export function PainelCorpos() {
  const definicoes = useDefinicoes();
  const instantaneo = useInstantaneo(5);
  const selecionado = useLoja((e) => e.selecionado);
  const selecionar = useLoja((e) => e.selecionar);

  const def = definicoes.find((d) => d.id === selecionado);
  const estado = instantaneo?.corpos.find((c) => c.id === selecionado);

  return (
    <div className="painel__conteudo">
      <div className="fichas">
        {definicoes.map((d) => {
          const e = instantaneo?.corpos.find((c) => c.id === d.id);
          return (
            <button
              key={d.id}
              className={`ficha${d.id === selecionado ? ' ficha--ativa' : ''}${
                e && !e.ativo ? ' ficha--inativa' : ''
              }`}
              style={{ '--cor-corpo': d.cor } as React.CSSProperties}
              onClick={() => selecionar(d.id)}
            >
              {d.nome}
            </button>
          );
        })}
      </div>

      {def && estado && instantaneo ? (
        <Inspetor def={def} estado={estado} instantaneo={instantaneo} definicoes={definicoes} />
      ) : (
        <p className="painel__intro">Escolhe um corpo para ver os detalhes.</p>
      )}
    </div>
  );
}

function Inspetor({
  def,
  estado,
  instantaneo,
  definicoes,
}: {
  def: DefinicaoCorpo;
  estado: EstadoCorpo;
  instantaneo: Instantaneo;
  definicoes: DefinicaoCorpo[];
}) {
  const executarAcao = useLoja((e) => e.executarAcao);
  const seguir = useLoja((e) => e.seguir);
  const seguido = useLoja((e) => e.seguido);

  const sol = instantaneo.corpos.find((c) => c.id === 'sol');
  const pai = instantaneo.corpos.find((c) => c.id === (def.orbita ?? 'sol'));
  const paiDef = definicoes.find((d) => d.id === (def.orbita ?? 'sol'));

  const distanciaAoSol = sol ? norma(subtrair(estado.posicao, sol.posicao)) : 0;
  const velocidade = uaPorDiaParaKmPorSegundo(norma(estado.velocidade));

  const elementos =
    pai && pai.ativo && pai.id !== def.id
      ? elementosOrbitais(
          subtrair(estado.posicao, pai.posicao),
          subtrair(estado.velocidade, pai.velocidade),
          pai.massa,
          estado.massa
        )
      : null;

  const temperatura =
    sol?.ativo && distanciaAoSol > 0
      ? kelvinParaCelsius(temperaturaEquilibrio(distanciaAoSol, def.albedo))
      : null;

  return (
    <div className="inspetor">
      <h2 className="painel__cabecalho" style={{ color: def.cor }}>
        {def.nome}
      </h2>
      <p className="inspetor__descricao">{def.descricao}</p>

      {!estado.ativo && (
        <p className="inspetor__estado">
          {estado.motivo === 'removido'
            ? 'Removido da simulação. A sua gravidade deixou de atuar.'
            : 'Fundiu-se com outro corpo numa colisão.'}
        </p>
      )}

      <dl className="grelha-dados">
        <div>
          <dt>Massa</dt>
          <dd>{formatarMassa(estado.massa)}</dd>
        </div>
        <div>
          <dt>Raio</dt>
          <dd>{estado.raioKm.toLocaleString('pt-PT', { maximumFractionDigits: 0 })} km</dd>
        </div>
        <div>
          <dt>Distância ao Sol</dt>
          <dd>{sol ? formatarDistancia(distanciaAoSol) : '—'}</dd>
        </div>
        <div>
          <dt>Velocidade</dt>
          <dd>{velocidade.toFixed(2)} km/s</dd>
        </div>
        {temperatura !== null && (
          <div>
            <dt>Temperatura de equilíbrio</dt>
            <dd>{temperatura.toFixed(0)} °C</dd>
          </div>
        )}
      </dl>

      {elementos && paiDef && (
        <div className="bloco">
          <h3>Órbita em torno de {paiDef.nome}</h3>
          {elementos.escapa ? (
            <p className="destaque destaque--alerta">
              Trajetória aberta. Com a energia que tem agora, este corpo nunca mais volta.
            </p>
          ) : (
            <dl className="grelha-dados">
              <div>
                <dt>Período</dt>
                <dd>{elementos.periodo ? formatarDuracao(elementos.periodo) : '—'}</dd>
              </div>
              <div>
                <dt>Excentricidade</dt>
                <dd>{elementos.excentricidade.toFixed(4)}</dd>
              </div>
              <div>
                <dt>Mais perto</dt>
                <dd>{formatarDistancia(elementos.periastro)}</dd>
              </div>
              <div>
                <dt>Mais longe</dt>
                <dd>{elementos.apoastro ? formatarDistancia(elementos.apoastro) : '—'}</dd>
              </div>
              <div>
                <dt>Inclinação</dt>
                <dd>{elementos.inclinacao.toFixed(2)}°</dd>
              </div>
            </dl>
          )}
        </div>
      )}

      <div className="bloco">
        <h3>Experimentar</h3>
        <div className="acoes">
          <button
            className={`botao${seguido === def.id ? ' botao--ativo' : ''}`}
            onClick={() => seguir(seguido === def.id ? null : def.id)}
          >
            {seguido === def.id ? 'a seguir' : 'seguir com a câmara'}
          </button>
        </div>

        <span className="acoes__etiqueta">Massa</span>
        <div className="acoes">
          {[0.25, 0.5, 2, 4].map((f) => (
            <button
              key={f}
              className="botao"
              disabled={!estado.ativo}
              onClick={() => executarAcao({ tipo: 'massa', corpo: def.id, fator: f })}
            >
              ×{f}
            </button>
          ))}
        </div>

        <span className="acoes__etiqueta">Velocidade</span>
        <div className="acoes">
          {[0.5, 0.9, 1.1, 1.5].map((f) => (
            <button
              key={f}
              className="botao"
              disabled={!estado.ativo}
              onClick={() => executarAcao({ tipo: 'velocidade', corpo: def.id, fator: f })}
            >
              ×{f}
            </button>
          ))}
        </div>

        <div className="acoes">
          <button
            className="botao botao--perigo"
            disabled={!estado.ativo}
            onClick={() => executarAcao({ tipo: 'remover', corpo: def.id })}
          >
            fazer desaparecer
          </button>
        </div>
      </div>
    </div>
  );
}

function formatarMassa(massasSolares: number): string {
  if (massasSolares === 0) return '—';
  if (massasSolares >= 0.01) return `${massasSolares.toFixed(3)} massas solares`;
  const kg = massasSolares * MASSA_SOLAR_KG;
  const expoente = Math.floor(Math.log10(kg));
  const mantissa = kg / Math.pow(10, expoente);
  return `${mantissa.toFixed(2)} × 10^${expoente} kg`;
}
