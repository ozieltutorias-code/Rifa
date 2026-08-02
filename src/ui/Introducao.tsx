import { useLoja } from '../estado/loja';

export function Introducao() {
  const fechar = useLoja((e) => e.fecharIntroducao);
  const aplicar = useLoja((e) => e.aplicarCenario);
  const definirReproducao = useLoja((e) => e.definirReproducao);

  return (
    <div className="cortina" role="dialog" aria-modal="true" aria-labelledby="titulo-introducao">
      <div className="cartao-introducao">
        <h1 id="titulo-introducao">Simulador do Sistema Solar</h1>
        <p>
          As posições e velocidades de partida são as reais de 1 de janeiro de 2025, obtidas do JPL
          Horizons da NASA. Daí em diante, cada movimento que vês é calculado passo a passo pela lei
          da gravitação universal.
        </p>
        <p>
          Podes mexer no sistema e ver o que acontece: tirar o Sol, mudar a massa de um planeta,
          travar a Terra, ou mandar uma estrela atravessar tudo.
        </p>

        <div className="cartao-introducao__acoes">
          <button
            className="botao botao--principal botao--largo"
            onClick={() => {
              aplicar('sem-sol');
              fechar();
            }}
          >
            Ver o que acontece sem o Sol
          </button>
          <button
            className="botao botao--largo"
            onClick={() => {
              definirReproducao(true);
              fechar();
            }}
          >
            Explorar o Sistema Solar real
          </button>
        </div>

        <p className="cartao-introducao__dica">
          Arrasta para rodar, junta dois dedos ou usa a roda do rato para aproximar, toca num corpo
          para o inspecionar.
        </p>
      </div>
    </div>
  );
}
