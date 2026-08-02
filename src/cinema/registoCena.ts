import type { CenaSolar } from '../visual/cena';

/** Ponte mínima entre a Visualizacao e o módulo de cutscenes. */
let cenaAtual: CenaSolar | null = null;

export function registarCena(cena: CenaSolar | null): void {
  cenaAtual = cena;
}

export function obterCena(): CenaSolar | null {
  return cenaAtual;
}
