import { CENARIOS } from '../cenarios/cenarios';
import { useLoja } from '../estado/loja';

export function PainelCenarios() {
  const ativo = useLoja((e) => e.cenarioAtivo);
  const aplicar = useLoja((e) => e.aplicarCenario);

  return (
    <div className="painel__conteudo">
      <p className="painel__intro">
        Cada cenário repõe o Sistema Solar nas condições reais de 2025 e aplica uma alteração. A
        partir daí é só gravitação de Newton: nada do que acontece está programado à mão.
      </p>

      <ul className="lista-cenarios">
        {CENARIOS.map((c) => (
          <li key={c.id}>
            <button
              className={`cartao-cenario${c.id === ativo ? ' cartao-cenario--ativo' : ''}`}
              onClick={() => aplicar(c.id)}
            >
              <span className="cartao-cenario__icone" aria-hidden="true">
                {c.icone}
              </span>
              <span>
                <strong>{c.nome}</strong>
                <span className="cartao-cenario__resumo">{c.resumo}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
