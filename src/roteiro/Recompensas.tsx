interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const RECOMPENSAS = [
  {
    tipo: 'Matéria Escura',
    valor: '75 pontos',
    detalhe: 'Scanner + momento em órbita',
  },
  {
    tipo: 'Enciclopédia',
    valor: '3 entradas',
    detalhe: 'Estação · Satélite · Detrito',
  },
  {
    tipo: 'Figurinhas',
    valor: '2 desbloqueadas',
    detalhe: 'Terra · ISS',
  },
  {
    tipo: 'Conquista',
    valor: 'Primeiro Passo nas Estrelas',
    detalhe: 'Tutorial concluído',
  },
  {
    tipo: 'Habilidade',
    valor: 'Raio Trator',
    detalhe: 'Tecla Q desbloqueada',
  },
] as const;

/** Resumo de recompensas do tutorial Missão 0. */
export function Recompensas({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-recompensas">
      <div className="slide__fundo slide__fundo--recompensas" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Resumo · Fim do tutorial</p>
        <h2 id="titulo-recompensas" className="slide__titulo">
          Missão 0 concluída.
          <em> O que o comandante leva consigo.</em>
        </h2>

        <ul className="recompensas">
          {RECOMPENSAS.map((r) => (
            <li key={r.tipo} className="recompensa">
              <span className="recompensa__tipo">{r.tipo}</span>
              <strong className="recompensa__valor">{r.valor}</strong>
              <span className="recompensa__detalhe">{r.detalhe}</span>
            </li>
          ))}
        </ul>

        <p className="slide__lacuna">
          Total de Matéria Escura: scanner (+25) + órbita (+50) ={' '}
          <em>75 pontos</em>. Pronto para a Missão 1.
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Ver as regras de design
          </button>
        </div>
      </div>
    </section>
  );
}
