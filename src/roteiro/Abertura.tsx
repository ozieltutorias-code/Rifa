interface Props {
  aoAvancar: () => void;
  aoVoltar: () => void;
}

const FALAS = [
  'Diário de bordo. Ano de 2187. Registro automático iniciado.',
  'Comandante, boa manhã. Sou EVA — sua Entidade Virtual de Astronavegação. Bem-vindo ao Programa Horizon.',
  'A humanidade está prestes a dar seu maior passo. Mas antes de partirmos para as estrelas… preciso ter certeza de que você está pronto.',
  'Sua nave é uma extensão de você. Vamos fazer um pequeno passeio pelo nosso quintal… o Sistema Solar. Preparado?',
] as const;

/** Cutscene de abertura — 45s. */
export function Abertura({ aoAvancar, aoVoltar }: Props) {
  return (
    <section className="slide slide--roteiro" aria-labelledby="titulo-abertura">
      <div className="slide__fundo slide__fundo--abertura" aria-hidden="true" />

      <div className="slide__conteudo slide__conteudo--largo">
        <p className="slide__indice">Abertura · Cutscene · 45s</p>
        <h2 id="titulo-abertura" className="slide__titulo">
          Tela preta. Respiração no capacete.
          <em> Fade in — a Terra pela janela.</em>
        </h2>

        <ol className="falas">
          {FALAS.map((fala, i) => (
            <li key={fala} className="fala">
              <span className="fala__quem">EVA</span>
              <p>“{fala}”</p>
              {i === 0 && (
                <span className="fala__cena">Som de respiração · registo automático</span>
              )}
              {i === 1 && (
                <span className="fala__cena">
                  Cockpit em 1ª pessoa · Sol nos hologramas do painel
                </span>
              )}
              {i === 3 && (
                <span className="fala__cena">Holograma 3D da nave a girar · motores em destaque</span>
              )}
            </li>
          ))}
        </ol>

        <p className="cta-jogo" aria-label="Botão no jogo">
          ESTOU PRONTO
        </p>

        <div className="slide__nav">
          <button className="cta cta--fantasma" onClick={aoVoltar}>
            Voltar
          </button>
          <button className="cta cta--principal" onClick={aoAvancar}>
            Parte 1 · Movimentação
          </button>
        </div>
      </div>
    </section>
  );
}
