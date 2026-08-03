import { useLoja } from '../estado/loja';

/**
 * Capa do produto — Slide 1.
 *
 * Uma só composição a ecrã inteiro: marca, uma linha de apoio, um CTA.
 * Os metadados de género/plataformas ficam fora do primeiro viewport de
 * propósito: aqui a marca tem de ser o sinal dominante.
 */
export function Introducao() {
  const fechar = useLoja((e) => e.fecharIntroducao);
  const aplicar = useLoja((e) => e.aplicarCenario);

  return (
    <div className="capa" role="dialog" aria-modal="true" aria-labelledby="marca-astrojornada">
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
        <p className="capa__serie">Protótipo · Módulo Sistema Solar</p>

        <h1 id="marca-astrojornada" className="capa__marca">
          Astrojornada
        </h1>

        <p className="capa__headline">Além das Estrelas</p>

        <p className="capa__apoio">
          Onde a ciência se torna a maior aventura do universo.
        </p>

        <div className="capa__ctas">
          <button
            className="capa__cta capa__cta--principal"
            onClick={() => {
              aplicar('sem-sol');
              fechar();
            }}
          >
            Entrar na jornada
          </button>
          <button
            className="capa__cta capa__cta--secundario"
            onClick={() => {
              aplicar('real');
              fechar();
            }}
          >
            Explorar o Sistema Solar
          </button>
        </div>
      </div>
    </div>
  );
}
