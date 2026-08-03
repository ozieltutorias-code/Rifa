interface Props {
  aoVoltar: () => void;
  aoReiniciar: () => void;
}

const PILARES = [
  {
    marca: 'Explorar',
    texto: 'Pilota uma nave pelo Sistema Solar até outras galáxias.',
  },
  {
    marca: 'Ciência real',
    texto: 'A ciência é a ferramenta para vencer desafios — não uma pausa no jogo.',
  },
  {
    marca: 'Jogar juntos',
    texto: 'Dois modos de dificuldade: crianças de 8 anos e adultos de 40 aprendem lado a lado.',
  },
  {
    marca: 'Enciclopédia Galáctica',
    texto: 'Preenche-se sozinha com dados reais enquanto se joga.',
  },
  {
    marca: 'EVA',
    texto: 'IA assistente que guia, ensina e faz perguntas adaptativas.',
  },
] as const;

/**
 * Slide 3 — O que é o jogo.
 *
 * Uma promessa central, depois os pilares em lista limpa (sem cartões).
 */
export function OJogo({ aoVoltar, aoReiniciar }: Props) {
  return (
    <section className="slide slide--jogo" aria-labelledby="titulo-jogo">
      <div className="slide__fundo slide__fundo--jogo" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">03 — O jogo</p>
        <h2 id="titulo-jogo" className="slide__titulo">
          Astrojornada é o jogo onde
          <em> explorar o universo</em>
          <span> e aprender ciência são a mesma ação.</span>
        </h2>

        <ol className="pilares">
          {PILARES.map((p, i) => (
            <li key={p.marca} className="pilar">
              <span className="pilar__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <strong>{p.marca}</strong>
                <p>{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoReiniciar}>
            Voltar à capa
          </button>
        </div>
      </div>
    </section>
  );
}
