interface Props {
  aoAvancar: () => void;
  aoRoteiro: () => void;
  aoPrototipo: () => void;
}

export function Capa({ aoAvancar, aoRoteiro, aoPrototipo }: Props) {
  return (
    <section className="slide slide--capa" aria-labelledby="marca-astrojornada">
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
        <p className="capa__serie">Edutainment · Simulação espacial · Aventura</p>
        <h1 id="marca-astrojornada" className="capa__marca">
          Astrojornada
        </h1>
        <p className="capa__headline">Além das Estrelas</p>
        <p className="capa__apoio">Onde a ciência se torna a maior aventura do universo.</p>

        <div className="capa__ctas">
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver o pitch
          </button>
          <button className="cta cta--fantasma" onClick={aoRoteiro}>
            Missão 0 · Roteiro
          </button>
          <button className="cta cta--fantasma" onClick={aoPrototipo}>
            Protótipo Unity
          </button>
          <a
            className="cta cta--fantasma"
            href={`${import.meta.env.BASE_URL}downloads/astrojornada-scripts-unity.zip`}
            download="astrojornada-scripts-unity.zip"
          >
            Baixar scripts
          </a>
        </div>
      </div>
    </section>
  );
}
