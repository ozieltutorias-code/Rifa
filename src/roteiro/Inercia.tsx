interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const ZONAS = [
  {
    nome: 'Zona 1 · fácil',
    detalhe: 'Zona grande — acelerar e travar dentro',
    fala: 'Acelere até a zona azul e freie dentro dela. Cuidado para não passar!',
  },
  {
    nome: 'Zona 2 · média',
    detalhe: 'Zona menor — controlo fino do freio',
    fala: 'Essa é menor. Controle bem o freio.',
  },
  {
    nome: 'Zona 3 · desafio',
    detalhe: 'Zona pequena — precisão de profissional',
    fala: 'Essa é para profissionais. Confio em você, Comandante!',
  },
] as const;

/** Parte 2 — Aceleração, freio e inércia. */
export function Inercia({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-inercia">
      <div className="slide__fundo slide__fundo--inercia" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Parte 2 · 2 min</p>
        <h2 id="titulo-inercia" className="slide__titulo">
          No espaço não existe atrito.
          <em> SHIFT acelera · ESPAÇO trava.</em>
        </h2>
        <p className="slide__apoio">
          Se acelerar, continua para sempre — a menos que freie. Aprendizado:
          inércia no vácuo (1.ª Lei de Newton), sem jargão no modo criança.
        </p>

        <ol className="pilares pilares--roteiro">
          {ZONAS.map((z, i) => (
            <li key={z.nome} className="pilar">
              <span className="pilar__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <strong>
                  {z.nome}
                  <span className="roadmap__periodo">{z.detalhe}</span>
                </strong>
                <p>“{z.fala}”</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="slide__lacuna">
          Se passar da zona: “Sem problemas! Dê meia-volta e tente de novo.”
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Parte 3 · Scanner
          </button>
        </div>
      </div>
    </section>
  );
}
