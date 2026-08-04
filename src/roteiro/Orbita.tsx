interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

/** Parte 4 — Gravidade, órbita e momento uau. */
export function Orbita({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-orbita">
      <div className="slide__fundo slide__fundo--orbita" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Parte 4 · 3 min · Momento uau</p>
        <h2 id="titulo-orbita" className="slide__titulo">
          Emergência: satélite a cair.
          <em> Raio Trator (Q) · linha verde de órbita.</em>
        </h2>

        <blockquote className="fala fala--destaque">
          <span className="fala__quem">EVA</span>
          <p>
            “Um satélite científico saiu de órbita e está caindo em direção à
            Terra. Precisamos reposicioná-lo. Rápido!”
          </p>
        </blockquote>

        <div className="roteiro-grelha">
          <div>
            <h3 className="pedido__rotulo">Gameplay</h3>
            <ul className="roteiro-lista">
              <li>Radar marca o satélite</li>
              <li>Q ativa o Raio Trator</li>
              <li>Empurrar até à linha holográfica verde</li>
              <li>Órbita estável a 3,07 km/s</li>
            </ul>
          </div>
          <div>
            <h3 className="pedido__rotulo">Ciência (modo adulto)</h3>
            <p className="roteiro-texto">
              Quanto mais longe do planeta, mais devagar orbita — Lei de Kepler.
              A Lua demora 27 dias; a Estação, 90 minutos.
            </p>
            <p className="scan-item__xp">+50 Matéria Escura</p>
          </div>
        </div>

        <p className="slide__lacuna">
          <em>Momento uau:</em> a câmara afasta-se — Terra inteira, satélite em
          órbita, Estação, Sol ao fundo. Música sobe.
          “Olhe para isso, Comandante. Nosso lar. E além dele… um universo
          inteiro esperando por nós.”
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Parte 5 · Mapa
          </button>
        </div>
      </div>
    </section>
  );
}
