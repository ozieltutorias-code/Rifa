interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const FONTES = [
  'Editais de cultura/tecnologia (Lei Rouanet, Lei Paulo Gustavo)',
  'FINEP / BNDES (inovação educacional)',
  'Aceleradoras de games (Games Brasil, BIG Festival)',
  'Investidor-anjo / publisher',
] as const;

const USO = [
  { fatia: '55%', destino: 'Desenvolvimento' },
  { fatia: '20%', destino: 'Arte e áudio' },
  { fatia: '15%', destino: 'Marketing' },
  { fatia: '10%', destino: 'Operações' },
] as const;

/** Slide 9 — O pedido de investimento. */
export function Pedido({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--pedido" aria-labelledby="titulo-pedido">
      <div className="slide__fundo slide__fundo--pedido" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">09 — O pedido</p>
        <h2 id="titulo-pedido" className="slide__titulo">
          Buscamos
          <em> R$ 450.000 em investimento semente.</em>
        </h2>

        <figure className="prova prova--destaque">
          <strong>R$ 450 mil</strong>
          <figcaption>
            capital para levar o protótipo ao lançamento em 18 meses.
            <cite>Break-even em 14 meses pós-lançamento · 30 mil cópias</cite>
          </figcaption>
        </figure>

        <div className="pedido-grelha">
          <div>
            <h3 className="pedido__rotulo">Fontes potenciais</h3>
            <ul className="pedido__lista">
              {FONTES.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="pedido__rotulo">Uso dos recursos</h3>
            <ul className="pedido__uso">
              {USO.map((u) => (
                <li key={u.destino}>
                  <span className="pedido__fatia">{u.fatia}</span>
                  <span>{u.destino}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver a visão final
          </button>
        </div>
      </div>
    </section>
  );
}
