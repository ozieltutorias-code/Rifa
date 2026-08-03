interface Props {
  aoPitch: () => void;
  aoRoteiro: () => void;
}

const SCRIPTS = [
  {
    ficheiro: 'NaveController.cs',
    onde: 'Objeto Nave + Rigidbody',
    papel: 'Física de voo, freio e motores',
  },
  {
    ficheiro: 'SistemaDeEscaneamento.cs',
    onde: 'Main Camera',
    papel: 'Scanner · segurar E · popups',
  },
  {
    ficheiro: 'ObjetoEscaneavel.cs',
    onde: 'Satélites, planetas, detritos',
    papel: 'Dados educativos + visual ciano/verde',
  },
  {
    ficheiro: 'GameManager.cs',
    onde: 'GameObject GameManager',
    papel: 'Matéria Escura, dificuldade, save',
  },
  {
    ficheiro: 'EnciclopediaManager.cs',
    onde: 'GameManager ou objeto separado',
    papel: 'Enciclopédia Galáctica + progresso',
  },
] as const;

/** Entregável 3/3 — lista dos scripts Unity. */
export function ListaScripts({ aoPitch, aoRoteiro }: Props) {
  const base = import.meta.env.BASE_URL;

  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-prototipo">
      <div className="slide__fundo slide__fundo--prototipo" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Entregável 3/3 · Unity / C#</p>
        <h1 id="titulo-prototipo" className="slide__titulo slide__titulo--marca">
          Protótipo
          <em> 5 scripts do coração do jogo.</em>
        </h1>
        <p className="slide__apoio">
          Copia para a pasta Assets/Scripts do teu projeto Unity 6, ou baixa o
          ZIP completo.
        </p>

        <ul className="scripts-lista">
          {SCRIPTS.map((s, i) => (
            <li key={s.ficheiro} className="script-item">
              <span className="script-item__num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <strong>
                  <a href={`${base}scripts-unity/${s.ficheiro}`} download={s.ficheiro}>
                    {s.ficheiro}
                  </a>
                </strong>
                <p>
                  {s.onde} — {s.papel}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="slide__nav">
          <a
            className="cta cta--principal"
            href={`${base}downloads/astrojornada-scripts-unity.zip`}
            download="astrojornada-scripts-unity.zip"
          >
            Baixar ZIP dos scripts
          </a>
          <button className="cta cta--fantasma" onClick={aoRoteiro}>
            Missão 0
          </button>
          <button className="cta cta--fantasma" onClick={aoPitch}>
            Pitch
          </button>
        </div>
      </div>
    </section>
  );
}
