import { useEffect, useRef, useState } from 'react';
import type { MensagemDoWorker, MensagemParaWorker } from '../fisica/protocolo';
import type { DefinicaoCorpo, Instantaneo } from '../fisica/tipos';

/**
 * Ponte entre a interface e o worker que corre a física.
 *
 * O worker publica um instantâneo a cada fotograma. Enviar isso diretamente
 * para o estado do React faria a aplicação inteira voltar a desenhar-se 60 vezes
 * por segundo, por isso o instantâneo fica guardado aqui e cada consumidor lê-o
 * ao ritmo de que precisa: a cena 3D a cada fotograma, os painéis de números
 * poucas vezes por segundo.
 */
class LigacaoFisica {
  private worker: Worker;
  private ouvintesInstantaneo = new Set<(i: Instantaneo) => void>();
  private ouvintesDefinicoes = new Set<(d: DefinicaoCorpo[]) => void>();

  ultimo: Instantaneo | null = null;
  definicoes: DefinicaoCorpo[] = [];

  constructor() {
    this.worker = new Worker(new URL('../fisica/worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (evento: MessageEvent<MensagemDoWorker>) => {
      const msg = evento.data;
      if (msg.tipo === 'instantaneo') {
        this.ultimo = msg.dados;
        for (const ouvinte of this.ouvintesInstantaneo) ouvinte(msg.dados);
      } else {
        this.definicoes = msg.corpos;
        for (const ouvinte of this.ouvintesDefinicoes) ouvinte(msg.corpos);
      }
    };
  }

  enviar(msg: MensagemParaWorker): void {
    this.worker.postMessage(msg);
  }

  aoInstantaneo(cb: (i: Instantaneo) => void): () => void {
    this.ouvintesInstantaneo.add(cb);
    return () => this.ouvintesInstantaneo.delete(cb);
  }

  aoDefinicoes(cb: (d: DefinicaoCorpo[]) => void): () => void {
    this.ouvintesDefinicoes.add(cb);
    if (this.definicoes.length > 0) cb(this.definicoes);
    return () => this.ouvintesDefinicoes.delete(cb);
  }
}

export const fisica = new LigacaoFisica();

/** Lê o instantâneo mais recente com uma frequência limitada, para os painéis. */
export function useInstantaneo(hz = 10): Instantaneo | null {
  const [valor, definir] = useState<Instantaneo | null>(fisica.ultimo);
  const ultimoEnvio = useRef(0);

  useEffect(() => {
    const intervalo = 1000 / hz;
    return fisica.aoInstantaneo((i) => {
      const agora = performance.now();
      if (agora - ultimoEnvio.current < intervalo) return;
      ultimoEnvio.current = agora;
      definir(i);
    });
  }, [hz]);

  return valor;
}

/** Metadados dos corpos atualmente presentes na simulação. */
export function useDefinicoes(): DefinicaoCorpo[] {
  const [defs, definir] = useState<DefinicaoCorpo[]>(fisica.definicoes);
  useEffect(() => fisica.aoDefinicoes(definir), []);
  return defs;
}
