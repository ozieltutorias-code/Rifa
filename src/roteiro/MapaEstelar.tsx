interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

/** Parte 5 — Mapa estelar e gancho da Missão 1. */
export function MapaEstelar({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-mapa">
      <div className="slide__fundo slide__fundo--mapa" aria-hidden="true" />

      <div className="slide__conteudo">
        <p className="slide__indice">Parte 5 · 1 min · A jornada começa</p>
        <h2 id="titulo-mapa" className="slide__titulo">
          Treinamento completo.
          <em> Abra o Mapa Estelar — tecla M.</em>
        </h2>

        <blockquote className="fala fala--destaque">
          <span className="fala__quem">EVA</span>
          <p>
            “Cada planeta, cada lua, cada estrela esconde segredos, desafios e
            conhecimento. A Lua é sua primeira missão oficial.”
          </p>
        </blockquote>

        <p className="roteiro-texto">
          Mapa 3D do Sistema Solar em tempo real. Só <strong>Terra</strong> e{' '}
          <strong>Lua</strong> iluminadas — o resto permanece escuro até ser
          descoberto.
        </p>

        <p className="cta-jogo cta-jogo--lua" aria-label="Botão no jogo">
          Iniciar Missão 1 · A Face Oculta da Lua
        </p>

        <p className="slide__lacuna">
          “Quanto mais você descobre, mais longe pode ir. O universo é vasto… e
          a jornada está apenas começando.”
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver as recompensas
          </button>
        </div>
      </div>
    </section>
  );
}
