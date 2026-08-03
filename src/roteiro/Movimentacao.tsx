interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

/** Parte 1 — Movimentação básica. */
export function Movimentacao({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-mov">
      <div className="slide__fundo slide__fundo--mov" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Parte 1 · 2 min</p>
        <h2 id="titulo-mov" className="slide__titulo">
          Toda jornada começa com um primeiro passo.
          <em> W A S D para mover a nave.</em>
        </h2>

        <blockquote className="fala fala--destaque">
          <span className="fala__quem">EVA</span>
          <p>
            “No espaço, não existe ‘cima’ ou ‘baixo’ como na Terra. Você é livre
            para ir em qualquer direção.”
          </p>
        </blockquote>

        <div className="roteiro-grelha">
          <div>
            <h3 className="pedido__rotulo">Objetivo</h3>
            <p className="roteiro-texto">
              Mover-se livremente ao redor da Estação Orbital e atravessar{' '}
              <strong>3 anéis holográficos</strong>.
            </p>
            <ul className="roteiro-lista">
              <li>Anel 1 — “Excelente!”</li>
              <li>Anel 2 — “Isso aí!”</li>
              <li>Anel 3 — “Perfeito, Comandante!”</li>
            </ul>
          </div>
          <div>
            <h3 className="pedido__rotulo">Feedback</h3>
            <ul className="roteiro-lista">
              <li>Partículas azuis nos motores ao acelerar</li>
              <li>Som grave e satisfatório de propulsão</li>
              <li>Estrelas com leve paralaxe</li>
              <li>Idle 10s → “Pressione W para ir para frente”</li>
            </ul>
          </div>
        </div>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Parte 2 · Inércia
          </button>
        </div>
      </div>
    </section>
  );
}
