interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const CANAIS: {
  canal: string;
  modelo: string;
  preco: string;
  potencial: string;
  destaque?: boolean;
}[] = [
  {
    canal: 'Venda direta (B2C)',
    modelo: 'Premium — compra única',
    preco: 'R$ 39,90 PC · R$ 24,90 mobile',
    potencial: '50 mil cópias no ano 1 → R$ 1,5M–2M',
    destaque: true,
  },
  {
    canal: 'Licenças escolares (B2B)',
    modelo: 'Assinatura anual',
    preco: 'R$ 5.000 / escola / ano',
    potencial: '100 escolas → R$ 500K/ano recorrente',
    destaque: true,
  },
  {
    canal: 'DLCs temáticos',
    modelo: 'Expansões pagas',
    preco: 'R$ 19,90 cada',
    potencial: 'Missões Históricas · Exoplanetas Reais',
  },
  {
    canal: 'Parcerias institucionais',
    modelo: 'Licenciamento',
    preco: 'Variável',
    potencial: 'NASA, ESA, planetários, museus',
  },
  {
    canal: 'Merchandising',
    modelo: 'Produtos físicos',
    preco: 'Variável',
    potencial: 'Livros, camisetas, kits educativos',
  },
];

/** Slide 6 — Monetização. */
export function Monetizacao({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--monetizacao" aria-labelledby="titulo-monetizacao">
      <div className="slide__fundo slide__fundo--monetizacao" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">06 — Monetização</p>
        <h2 id="titulo-monetizacao" className="slide__titulo">
          Três motores de receita:
          <em> Premium, escolas e expansões.</em>
        </h2>
        <p className="slide__apoio">
          Compra única para famílias, assinatura recorrente para instituições e
          DLCs para quem quiser ir mais longe no universo.
        </p>

        <div className="comp comp--canais" role="table" aria-label="Canais de monetização">
          <div className="comp__cabeca comp__cabeca--canais" role="row">
            <span role="columnheader">Canal</span>
            <span role="columnheader">Modelo</span>
            <span role="columnheader">Preço</span>
            <span role="columnheader">Potencial</span>
          </div>
          {CANAIS.map((c) => (
            <div
              key={c.canal}
              className={`comp__linha comp__linha--canais${c.destaque ? ' comp__linha--destaque' : ''}`}
              role="row"
            >
              <span role="cell" className="comp__nome">
                {c.canal}
              </span>
              <span role="cell" className="comp__nota">
                {c.modelo}
              </span>
              <span role="cell" className="comp__nota">
                {c.preco}
              </span>
              <span role="cell" className="comp__nota">
                {c.potencial}
              </span>
            </div>
          ))}
        </div>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver o roadmap
          </button>
        </div>
      </div>
    </section>
  );
}
