import { create } from 'zustand';
import { cenarioPorId } from '../cenarios/cenarios';
import type { Acao } from '../cenarios/cenarios';
import { cutsceneDoCenario } from '../cinema/roteiro';
import { OPCOES_VISUAIS_PADRAO, type OpcoesVisuais } from '../visual/cena';
import { fisica } from './ligacaoFisica';

export type Painel = 'cenarios' | 'corpos' | 'aparencia' | 'explicacao';

interface Loja {
  aReproduzir: boolean;
  diasPorSegundo: number;
  cenarioAtivo: string;
  selecionado: string | null;
  seguido: string | null;
  painel: Painel | null;
  atrasoDaGravidade: boolean;
  colisoes: boolean;
  opcoesVisuais: OpcoesVisuais;
  /** Pedido de reenquadramento da câmara, consumido pela cena. */
  pedidoCamara: { distancia: number; alvo: string | null; contador: number } | null;
  mostrarIntroducao: boolean;
  /** Verdadeiro enquanto o cenário corre em câmara lenta à espera do momento-chave. */
  aguardaAceleracao: boolean;
  /** Cutscene cinematográfica a decorrer (câmara 3D ou vídeo Veo). */
  cutsceneAtiva: boolean;
  /** Se verdadeiro e houver chave Gemini, tenta gerar o clip com o Veo. */
  preferirVeo: boolean;

  alternarReproducao: () => void;
  definirReproducao: (valor: boolean) => void;
  definirVelocidade: (dias: number) => void;
  /** Passa da câmara lenta inicial para a velocidade normal do cenário. */
  concluirCamaraLenta: () => void;
  aplicarCenario: (id: string) => void;
  executarAcao: (acao: Acao) => void;
  reiniciar: () => void;
  avancar: (dias: number) => void;
  selecionar: (id: string | null) => void;
  seguir: (id: string | null) => void;
  abrirPainel: (painel: Painel | null) => void;
  definirOpcoesVisuais: (parcial: Partial<OpcoesVisuais>) => void;
  definirAtrasoDaGravidade: (valor: boolean) => void;
  definirColisoes: (valor: boolean) => void;
  enquadrar: (distancia: number, alvo?: string | null) => void;
  fecharIntroducao: () => void;
  iniciarCutscene: () => void;
  terminarCutscene: () => void;
  definirPreferirVeo: (valor: boolean) => void;
}

export const useLoja = create<Loja>((set, get) => ({
  aReproduzir: false,
  diasPorSegundo: 20,
  cenarioAtivo: 'real',
  selecionado: 'terra',
  seguido: null,
  painel: 'cenarios',
  atrasoDaGravidade: true,
  colisoes: true,
  opcoesVisuais: { ...OPCOES_VISUAIS_PADRAO },
  pedidoCamara: null,
  mostrarIntroducao: true,
  aguardaAceleracao: false,
  cutsceneAtiva: false,
  preferirVeo: true,

  alternarReproducao: () => {
    const valor = !get().aReproduzir;
    fisica.enviar({ tipo: 'reproduzir', valor });
    set({ aReproduzir: valor });
  },

  definirReproducao: (valor) => {
    fisica.enviar({ tipo: 'reproduzir', valor });
    set({ aReproduzir: valor });
  },

  definirVelocidade: (dias) => {
    fisica.enviar({ tipo: 'velocidade', diasPorSegundo: dias });
    // Mexer no cursor cancela a aceleração automática: manda quem está a ver.
    set({ diasPorSegundo: dias, aguardaAceleracao: false });
  },

  concluirCamaraLenta: () => {
    if (!get().aguardaAceleracao) return;
    const dias = cenarioPorId(get().cenarioAtivo).velocidadeSugerida;
    fisica.enviar({ tipo: 'velocidade', diasPorSegundo: dias });
    set({ diasPorSegundo: dias, aguardaAceleracao: false });
  },

  aplicarCenario: (id) => {
    const cenario = cenarioPorId(id);
    const temCutscene = Boolean(cutsceneDoCenario(id));
    const velocidade = cenario.velocidadeInicial ?? cenario.velocidadeSugerida;
    fisica.enviar({ tipo: 'cenario', id });
    fisica.enviar({ tipo: 'velocidade', diasPorSegundo: velocidade });
    // Durante a cutscene a simulação fica em pausa; retoma no terminarCutscene.
    fisica.enviar({ tipo: 'reproduzir', valor: !temCutscene });
    set((estado) => ({
      cenarioAtivo: id,
      diasPorSegundo: velocidade,
      aguardaAceleracao: cenario.velocidadeInicial !== undefined,
      aReproduzir: !temCutscene,
      seguido: cenario.seguir ?? null,
      selecionado: cenario.seguir ?? estado.selecionado,
      painel: temCutscene ? null : 'explicacao',
      cutsceneAtiva: temCutscene,
      pedidoCamara: {
        distancia: cenario.enquadramento,
        alvo: cenario.seguir ?? null,
        contador: (estado.pedidoCamara?.contador ?? 0) + 1,
      },
    }));
  },

  executarAcao: (acao) => {
    fisica.enviar({ tipo: 'acao', acao });
  },

  reiniciar: () => {
    fisica.enviar({ tipo: 'reiniciar' });
    fisica.enviar({ tipo: 'reproduzir', valor: false });
    set((estado) => ({
      aReproduzir: false,
      cenarioAtivo: 'real',
      aguardaAceleracao: false,
      cutsceneAtiva: false,
      pedidoCamara: {
        distancia: 12,
        alvo: null,
        contador: (estado.pedidoCamara?.contador ?? 0) + 1,
      },
    }));
  },

  avancar: (dias) => fisica.enviar({ tipo: 'avancar', dias }),

  selecionar: (id) => set({ selecionado: id }),

  seguir: (id) =>
    set((estado) => ({
      seguido: id,
      selecionado: id ?? estado.selecionado,
      pedidoCamara: id
        ? { distancia: 0.05, alvo: id, contador: (estado.pedidoCamara?.contador ?? 0) + 1 }
        : estado.pedidoCamara,
    })),

  abrirPainel: (painel) => set((estado) => ({ painel: estado.painel === painel ? null : painel })),

  definirOpcoesVisuais: (parcial) =>
    set((estado) => ({ opcoesVisuais: { ...estado.opcoesVisuais, ...parcial } })),

  definirAtrasoDaGravidade: (valor) => {
    fisica.enviar({ tipo: 'opcoes', atrasoDaGravidade: valor });
    set({ atrasoDaGravidade: valor });
  },

  definirColisoes: (valor) => {
    fisica.enviar({ tipo: 'opcoes', colisoes: valor });
    set({ colisoes: valor });
  },

  enquadrar: (distancia, alvo) =>
    set((estado) => ({
      pedidoCamara: {
        distancia,
        alvo: alvo ?? null,
        contador: (estado.pedidoCamara?.contador ?? 0) + 1,
      },
    })),

  fecharIntroducao: () => set({ mostrarIntroducao: false }),

  iniciarCutscene: () => set({ cutsceneAtiva: true, aReproduzir: false }),

  terminarCutscene: () => {
    fisica.enviar({ tipo: 'reproduzir', valor: true });
    set({ cutsceneAtiva: false, aReproduzir: true, painel: 'explicacao' });
  },

  definirPreferirVeo: (valor) => set({ preferirVeo: valor }),
}));
