interface Props {
  aoAvancar: () => void;
  aoPitch: () => void;
}

/** Capa do entregável — Missão 0 (com imagem full-bleed). */
export function CapaMissao({ aoAvancar, aoPitch }: Props) {
  return (
    <section className="slide slide--capa slide--missao" aria-labelledby="titulo-missao0">
      <div className="capa__ceu" aria-hidden="true">
        <img
          className="capa__hero"
          src={`${import.meta.env.BASE_URL}capa-hero.png`}
          alt=""
          decoding="async"
        />
        <div className="capa__estrelas" />
        <div className="capa__vinheta" />
      </div>

      <div className="capa__composicao">
        <p className="capa__serie">Entregável 2/3 · Roteiro</p>
        <h1 id="titulo-missao0" className="capa__marca capa__marca--missao">
          Missão 0
        </h1>
        <p className="capa__headline">O Despertar do Comandante</p>
        <p className="capa__apoio">
          Tutorial de 8–10 minutos na Estação Orbital Terra. Ensina todas as
          mecânicas principais — sem parecer um tutorial.
        </p>

        <ul className="missao-meta missao-meta--capa">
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

        <div className="capa__ctas">
          <button className="cta cta--principal" onClick={aoAvancar}>
            Começar a abertura
          </button>
          <button className="cta cta--fantasma" onClick={aoPitch}>
            Ver o pitch
          </button>
        </div>
      </div>
    </section>
  );
}
