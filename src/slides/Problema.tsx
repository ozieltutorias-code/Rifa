interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

/**
 * Slide 2 — O problema.
 *
 * Um propósito: mostrar a lacuna. A estatística dominante abre a secção;
 * as outras sustentam sem virar dashboard.
 */
export function Problema({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--problema" aria-labelledby="titulo-problema">
      <div className="slide__fundo slide__fundo--problema" aria-hidden="true" />

      <div className="slide__conteudo">
        <p className="slide__indice">02 — O problema</p>
        <h2 id="titulo-problema" className="slide__titulo">
          As crianças querem aventura.
          <span> Os pais querem aprendizado.</span>
          <em> Quase nenhum jogo entrega os dois.</em>
        </h2>

        <p className="slide__apoio">
          O mercado está partido entre jogos que entretêm sem ensinar e conteúdos
          educativos que ninguém completa.
        </p>

        <figure className="prova prova--destaque">
          <strong>82%</strong>
          <figcaption>
            dos jogos educativos são abandonados em menos de 10 minutos por serem
            “entediantes”.
            <cite>Pesquisa interna de mercado</cite>
          </figcaption>
        </figure>

        <div className="provas">
          <figure className="prova">
            <strong>73%</strong>
            <figcaption>
              dos pais sentem culpa com o tempo de ecrã dos filhos.
              <cite>Common Sense Media, 2025</cite>
            </figcaption>
          </figure>
          <figure className="prova">
            <strong>&lt;5%</strong>
            <figcaption>
              dos estudantes formados em STEM na América Latina vêm do Brasil.
              <cite>OCDE, 2024</cite>
            </figcaption>
          </figure>
        </div>

        <p className="slide__lacuna">
          Não existe um jogo que una a emoção de <em>No Man&apos;s Sky</em> com o
          aprendizado de <em>Kerbal Space Program</em> de forma acessível para crianças.
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Conhecer o jogo
          </button>
        </div>
      </div>
    </section>
  );
}
