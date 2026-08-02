import { useLoja } from '../estado/loja';

/** Velocidades disponíveis, em dias de simulação por segundo real. */
const VELOCIDADES = [1, 5, 20, 60, 200, 700, 2500, 9000];

function rotularVelocidade(dias: number): string {
  if (dias < 30) return `${dias} d/s`;
  if (dias < 365) return `${(dias / 30.44).toFixed(0)} meses/s`;
  return `${(dias / 365.25).toFixed(dias < 3650 ? 1 : 0)} anos/s`;
}

export function Controlos() {
  const aReproduzir = useLoja((e) => e.aReproduzir);
  const alternar = useLoja((e) => e.alternarReproducao);
  const diasPorSegundo = useLoja((e) => e.diasPorSegundo);
  const definirVelocidade = useLoja((e) => e.definirVelocidade);
  const reiniciar = useLoja((e) => e.reiniciar);
  const avancar = useLoja((e) => e.avancar);
  const seguido = useLoja((e) => e.seguido);
  const seguir = useLoja((e) => e.seguir);
  const enquadrar = useLoja((e) => e.enquadrar);

  const indice = Math.max(
    0,
    VELOCIDADES.findIndex((v) => v >= diasPorSegundo)
  );

  return (
    <footer className="controlos">
      <button
        className={`botao botao--principal${aReproduzir ? ' botao--ativo' : ''}`}
        onClick={alternar}
        aria-label={aReproduzir ? 'Pausar' : 'Reproduzir'}
      >
        {aReproduzir ? '❚❚' : '▶'}
      </button>

      <div className="controlos__velocidade">
        <input
          type="range"
          min={0}
          max={VELOCIDADES.length - 1}
          step={1}
          value={indice}
          onChange={(e) => definirVelocidade(VELOCIDADES[Number(e.target.value)])}
          aria-label="Velocidade da simulação"
        />
        <span className="controlos__valor">{rotularVelocidade(diasPorSegundo)}</span>
      </div>

      <div className="controlos__grupo">
        <button className="botao" onClick={() => avancar(1)} title="Avançar um dia">
          +1 d
        </button>
        <button className="botao" onClick={() => avancar(365.25)} title="Avançar um ano">
          +1 ano
        </button>
        <button
          className={`botao${seguido ? ' botao--ativo' : ''}`}
          onClick={() => seguir(null)}
          disabled={!seguido}
          title="Deixar de seguir o corpo selecionado"
        >
          largar câmara
        </button>
        <button className="botao" onClick={() => enquadrar(12, null)} title="Ver o sistema inteiro">
          enquadrar
        </button>
        <button className="botao botao--perigo" onClick={reiniciar}>
          reiniciar
        </button>
      </div>
    </footer>
  );
}
