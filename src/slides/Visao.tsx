interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

/** Slide 10 — Visão final e contacto. */
export function Visao({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--visao" aria-labelledby="titulo-visao">
      <div className="slide__fundo slide__fundo--visao" aria-hidden="true" />

      <div className="slide__conteudo">
        <p className="slide__indice">10 — Visão final</p>
        <blockquote className="visao__citacao" id="titulo-visao">
          <p>
            Imagina um mundo onde cada criança que sonha em ser astronauta possa,
            de fato, aprender a física para chegar lá — tudo enquanto se diverte.
          </p>
          <p className="visao__fecho">Esse mundo começa com o Astrojornada.</p>
        </blockquote>

        <dl className="visao__contacto">
          <div>
            <dt>Contacto</dt>
            <dd>
              <a href="mailto:ozielv35@gmail.com">ozielv35@gmail.com</a>
            </dd>
          </div>
          <div>
            <dt>WhatsApp</dt>
            <dd>
              <a href="https://wa.me/5519990088307" rel="noopener noreferrer" target="_blank">
                19 99008-8307
              </a>
            </dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd>Pré-produção — protótipo em desenvolvimento</dd>
          </div>
        </dl>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Voltar à capa
          </button>
        </div>
      </div>
    </section>
  );
}
