interface Props {
  aoAvancar: () => void;
  aoPitch: () => void;
}

/** Capa do entregável — Missão 0. */
export function CapaMissao({ aoAvancar, aoPitch }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-missao0">
      <div className="slide__fundo slide__fundo--roteiro" aria-hidden="true" />

      <div className="slide__conteudo">
        <p className="slide__indice">Entregável 2/3 · Roteiro</p>
        <h1 id="titulo-missao0" className="slide__titulo slide__titulo--marca">
          Missão 0
          <em> O Despertar do Comandante</em>
        </h1>
        <p className="slide__apoio">
          Tutorial de 8–10 minutos na Estação Orbital Terra. Ensina todas as
          mecânicas principais — sem parecer um tutorial.
        </p>

        <ul className="missao-meta">
          <li>
            <span>Cenário</span>
            <strong>Estação Orbital · órbita baixa</strong>
          </li>
          <li>
            <span>Duração</span>
            <strong>8 a 10 minutos</strong>
          </li>
          <li>
            <span>Ano</span>
            <strong>2187 · Programa Horizon</strong>
          </li>
        </ul>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoPitch}>
            Ver o pitch
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Começar a abertura
          </button>
        </div>
      </div>
    </section>
  );
}
