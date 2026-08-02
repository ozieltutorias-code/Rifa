import type { Acao } from '../cenarios/cenarios';
import type { DefinicaoCorpo, Instantaneo } from './tipos';

/** Mensagens que a interface envia para o worker de física. */
export type MensagemParaWorker =
  | { tipo: 'reproduzir'; valor: boolean }
  | { tipo: 'velocidade'; diasPorSegundo: number }
  | { tipo: 'passo'; dias: number }
  | { tipo: 'opcoes'; atrasoDaGravidade?: boolean; colisoes?: boolean }
  | { tipo: 'cenario'; id: string }
  | { tipo: 'acao'; acao: Acao }
  | { tipo: 'reiniciar' }
  | { tipo: 'avancar'; dias: number };

/** Mensagens que o worker devolve à interface. */
export type MensagemDoWorker =
  | { tipo: 'instantaneo'; dados: Instantaneo }
  | { tipo: 'definicoes'; corpos: DefinicaoCorpo[] };
