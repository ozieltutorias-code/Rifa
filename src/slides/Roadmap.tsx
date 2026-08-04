interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const FASES = [
  {
    fase: 'Pré-produção',
    periodo: 'Meses 1–3',
    marco: 'Protótipo jogável, GDD final, arte conceitual',
    investimento: 'R$ 80.000',
  },
  {
    fase: 'Produção',
    periodo: 'Meses 4–12',
    marco: 'Alpha com Sistema Solar completo, 4 fases',
    investimento: 'R$ 250.000',
  },
  {
    fase: 'Beta e polimento',
    periodo: 'Meses 13–15',
    marco: 'Beta público na Steam, testes com 5 escolas',
    investimento: 'R$ 70.000',
  },
  {
    fase: 'Lançamento',
    periodo: 'Mês 18',
    marco: 'Steam + App Store + Google Play',
    investimento: 'R$ 50.000 marketing',
  },
  {
    fase: 'Pós-lançamento',
    periodo: 'Mês 19+',
    marco: 'DLCs, Nintendo Switch, expansão B2B',
    investimento: 'Receita própria',
  },
] as const;

/** Slide 7 — Roadmap e investimento. */
export function Roadmap({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roadmap" aria-labelledby="titulo-roadmap">
      <div className="slide__fundo slide__fundo--roadmap" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">07 — Roadmap</p>
        <h2 id="titulo-roadmap" className="slide__titulo">
          18 meses até ao lançamento.
          <em> Investimento total: R$ 450.000.</em>
        </h2>

        <ol className="pilares pilares--roadmap">
          {FASES.map((f, i) => (
            <li key={f.fase} className="pilar">
              <span className="pilar__num">{String(i + 1).padStart(2, '0')}</span>
              <div className="roadmap__linha">
                <div>
                  <strong>
                    {f.fase}
                    <span className="roadmap__periodo">{f.periodo}</span>
                  </strong>
                  <p>{f.marco}</p>
                </div>
                <span className="roadmap__valor">{f.investimento}</span>
              </div>
            </li>
          ))}
        </ol>

        <p className="slide__lacuna">
          Depois do mês 18, DLCs e Switch avançam com receita própria — sem nova
          ronda de capital para o core loop.
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver a equipa
          </button>
        </div>
      </div>
    </section>
  );
}
