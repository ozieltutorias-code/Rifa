interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

/**
 * Slide 4 — Oportunidade de mercado.
 *
 * Um número abre a composição (US$ 130 Bi). O resto sustenta a escala
 * sem virar dashboard: CAGR, Steam e o gasto escolar no Brasil.
 */
export function Mercado({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--mercado" aria-labelledby="titulo-mercado">
      <div className="slide__fundo slide__fundo--mercado" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">04 — Mercado</p>
        <h2 id="titulo-mercado" className="slide__titulo">
          O mercado de jogos educativos
          <em> vai triplicar até 2032.</em>
        </h2>
        <p className="slide__apoio">
          Astrojornada entra no cruzamento de três curvas: edutainment global,
          nicho espacial na Steam e tecnologia educacional nas escolas.
        </p>

        <figure className="prova prova--destaque">
          <strong>US$ 130 Bi</strong>
          <figcaption>
            previsão do mercado global de jogos educativos em 2032 — hoje em
            US$ 37 bilhões (2026).
            <cite>Mercado global · CAGR +20%/ano</cite>
          </figcaption>
        </figure>

        <div className="provas provas--tres">
          <figure className="prova">
            <strong>+20%</strong>
            <figcaption>
              crescimento anual composto até 2032.
              <cite>CAGR</cite>
            </figcaption>
          </figure>
          <figure className="prova">
            <strong>Top 5</strong>
            <figcaption>
              nichos mais lucrativos na Steam: jogos espaciais.
              <cite>Steam</cite>
            </figcaption>
          </figure>
          <figure className="prova">
            <strong>R$ 4,2 Bi</strong>
            <figcaption>
              gasto anual das escolas brasileiras com tecnologia educacional.
              <cite>Brasil · B2B escolar</cite>
            </figcaption>
          </figure>
        </div>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver a concorrência
          </button>
        </div>
      </div>
    </section>
  );
}
