interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

type Nivel = 'sim' | 'nao' | 'parcial';

interface Linha {
  jogo: string;
  divertido: Nivel;
  educativo: Nivel;
  acessivel: Nivel;
  monetizacao: string;
  destaque?: boolean;
}

const LINHAS: Linha[] = [
  {
    jogo: 'Kerbal Space Program',
    divertido: 'sim',
    educativo: 'sim',
    acessivel: 'nao',
    monetizacao: 'Premium',
  },
  {
    jogo: "No Man's Sky",
    divertido: 'sim',
    educativo: 'nao',
    acessivel: 'parcial',
    monetizacao: 'Premium + DLCs',
  },
  {
    jogo: 'Minecraft Education',
    divertido: 'parcial',
    educativo: 'sim',
    acessivel: 'sim',
    monetizacao: 'Assinatura',
  },
  {
    jogo: 'Outer Wilds',
    divertido: 'sim',
    educativo: 'parcial',
    acessivel: 'parcial',
    monetizacao: 'Premium',
  },
  {
    jogo: 'Astrojornada',
    divertido: 'sim',
    educativo: 'sim',
    acessivel: 'sim',
    monetizacao: 'Premium + B2B + DLCs',
    destaque: true,
  },
];

function Celula({ nivel, nota }: { nivel?: Nivel; nota?: string }) {
  if (nota) return <span className="comp__nota">{nota}</span>;
  const mapa = {
    sim: { classe: 'comp__selo--sim', texto: 'Sim' },
    nao: { classe: 'comp__selo--nao', texto: 'Não' },
    parcial: { classe: 'comp__selo--parcial', texto: 'Parcial' },
  } as const;
  const item = mapa[nivel ?? 'nao'];
  return <span className={`comp__selo ${item.classe}`}>{item.texto}</span>;
}

/**
 * Slide 5 — Concorrência.
 *
 * Uma leitura: só a Astrojornada marca divertido + educativo + acessível
 * para crianças, com monetização Premium + B2B + DLCs.
 */
export function Concorrencia({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--concorrencia" aria-labelledby="titulo-concorrencia">
      <div className="slide__fundo slide__fundo--concorrencia" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">05 — Concorrência</p>
        <h2 id="titulo-concorrencia" className="slide__titulo">
          Ninguém ocupa o centro
          <em> divertido + educativo + acessível.</em>
        </h2>
        <p className="slide__apoio">
          Kerbal ensina mas é complexo demais. No Man&apos;s Sky diverte sem ensinar.
          Minecraft Education ensina sem a emoção de explorar o cosmos.
        </p>

        <div className="comp" role="table" aria-label="Comparação competitiva">
          <div className="comp__cabeca" role="row">
            <span role="columnheader">Jogo</span>
            <span role="columnheader">Divertido</span>
            <span role="columnheader">Educativo</span>
            <span role="columnheader">Acessível</span>
            <span role="columnheader">Monetização</span>
          </div>
          {LINHAS.map((l) => (
            <div
              key={l.jogo}
              className={`comp__linha${l.destaque ? ' comp__linha--destaque' : ''}`}
              role="row"
            >
              <span role="cell" className="comp__nome">
                {l.jogo}
              </span>
              <span role="cell">
                <Celula nivel={l.divertido} />
              </span>
              <span role="cell">
                <Celula nivel={l.educativo} />
              </span>
              <span role="cell">
                <Celula
                  nivel={l.acessivel}
                  nota={
                    l.jogo === 'Kerbal Space Program'
                      ? 'Complexo demais'
                      : undefined
                  }
                />
              </span>
              <span role="cell">
                <Celula nota={l.monetizacao} />
              </span>
            </div>
          ))}
        </div>

        <p className="slide__lacuna">
          Astrojornada é a única a fechar o triângulo: aventura espacial, ciência
          real e jogabilidade para crianças — com canal Premium e licenças B2B.
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver monetização
          </button>
        </div>
      </div>
    </section>
  );
}
