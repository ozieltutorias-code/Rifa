interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const OBJETOS = [
  {
    icone: 'Estação',
    titulo: 'Estação Orbital Horizon',
    dados: 'Altitude 408 km · 27.600 km/h',
    curiosidade:
      'A cada 90 minutos dá uma volta completa na Terra — 16 nasceres do sol por dia.',
    recompensa: '+10 Matéria Escura',
  },
  {
    icone: 'Satélite',
    titulo: 'Satélite geoestacionário',
    dados: 'Órbita 35.786 km · telecomunicações',
    curiosidade:
      'Gira à mesma velocidade da Terra — por isso parece “parado” no céu.',
    recompensa: '+10 Matéria Escura',
  },
  {
    icone: 'Detrito',
    titulo: 'Detrito espacial',
    dados: 'Estágio de foguete desativado',
    curiosidade:
      'Mais de 36.000 objetos maiores que 10 cm orbitam a Terra. O lixo espacial é um problema real.',
    recompensa: '+5 Matéria Escura',
  },
] as const;

/** Parte 3 — Scanner científico. */
export function Scanner({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-scanner">
      <div className="slide__fundo slide__fundo--scanner" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Parte 3 · 2 min · Mecânica central</p>
        <h2 id="titulo-scanner" className="slide__titulo">
          Aponte. Segure E.
          <em> Dados → Enciclopédia + Matéria Escura.</em>
        </h2>
        <p className="slide__apoio">
          O Scanner Científico alimenta a Enciclopédia Galáctica e gera o
          combustível que leva às estrelas. Escaneia 3 objetos (barra ~2s).
        </p>

        <ul className="scan-lista">
          {OBJETOS.map((o) => (
            <li key={o.titulo} className="scan-item">
              <span className="scan-item__tipo">{o.icone}</span>
              <div>
                <strong>{o.titulo}</strong>
                <p className="scan-item__dados">{o.dados}</p>
                <p>{o.curiosidade}</p>
              </div>
              <span className="scan-item__xp">{o.recompensa}</span>
            </li>
          ))}
        </ul>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Parte 4 · Órbita
          </button>
        </div>
      </div>
    </section>
  );
}
