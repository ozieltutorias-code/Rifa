interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

type Estado = 'definido' | 'buscando' | 'negociacao';

const EQUIPA: { cargo: string; responsavel: string; estado: Estado; rotulo: string }[] = [
  {
    cargo: 'Diretor criativo / Game designer',
    responsavel: 'Oziel (Fundador)',
    estado: 'definido',
    rotulo: 'Definido',
  },
  {
    cargo: 'Programador Unity / C#',
    responsavel: 'A contratar / freelancer',
    estado: 'buscando',
    rotulo: 'A buscar',
  },
  {
    cargo: 'Artista 3D / UI designer',
    responsavel: 'A contratar / freelancer',
    estado: 'buscando',
    rotulo: 'A buscar',
  },
  {
    cargo: 'Sound designer / compositor',
    responsavel: 'A contratar / freelancer',
    estado: 'buscando',
    rotulo: 'A buscar',
  },
  {
    cargo: 'Consultor científico',
    responsavel: 'Parceria com universidade / planetário',
    estado: 'negociacao',
    rotulo: 'Em negociação',
  },
  {
    cargo: 'QA / testador educacional',
    responsavel: 'Parceria com escolas-piloto',
    estado: 'negociacao',
    rotulo: 'Em negociação',
  },
];

/** Slide 8 — Equipa. */
export function Equipa({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--equipa" aria-labelledby="titulo-equipa">
      <div className="slide__fundo slide__fundo--equipa" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">08 — Equipa</p>
        <h2 id="titulo-equipa" className="slide__titulo">
          Núcleo definido.
          <em> Especialistas a juntar-se.</em>
        </h2>
        <p className="slide__apoio">
          A visão criativa está com o fundador. Engenharia, arte, som e ciência
          entram por contratação e parcerias.
        </p>

        <ul className="equipa">
          {EQUIPA.map((e) => (
            <li key={e.cargo} className="equipa__item">
              <div>
                <strong>{e.cargo}</strong>
                <p>{e.responsavel}</p>
              </div>
              <span className={`equipa__estado equipa__estado--${e.estado}`}>{e.rotulo}</span>
            </li>
          ))}
        </ul>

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
