interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const REGRAS = [
  {
    regra: 'Impossível perder',
    descricao:
      'Não existe “Game Over” no tutorial. Se errar, a EVA dá dicas gentis.',
  },
  {
    regra: 'Sem texto longo',
    descricao:
      'Toda a informação vem por áudio (EVA) + popups curtos.',
  },
  {
    regra: 'Progressão natural',
    descricao:
      'Cada mecânica é ensinada quando o jogador precisa dela — não antes.',
  },
  {
    regra: 'Acessibilidade',
    descricao:
      'Legendas grandes, narração em áudio, cores amigáveis a daltonismo.',
  },
  {
    regra: 'Duração máxima',
    descricao:
      '10 minutos. Se passar disso, o jogador perde o interesse.',
  },
  {
    regra: 'Gancho emocional',
    descricao:
      'O fim fecha com um “momento uau” visual que faz querer continuar.',
  },
] as const;

/** Regras de design do tutorial Missão 0. */
export function Regras({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-regras">
      <div className="slide__fundo slide__fundo--regras" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Design · Princípios do tutorial</p>
        <h2 id="titulo-regras" className="slide__titulo">
          Seis regras.
          <em> Ensina sem parecer um tutorial.</em>
        </h2>

        <ol className="regras">
          {REGRAS.map((r, i) => (
            <li key={r.regra} className="regra">
              <span className="regra__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <strong>{r.regra}</strong>
                <p>{r.descricao}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Voltar ao início
          </button>
        </div>
      </div>
    </section>
  );
}
