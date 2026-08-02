import { G, JD_EPOCA, JD_UNIX, SEGUNDOS_POR_DIA } from './constantes';

export type Vetor = readonly [number, number, number];

export function subtrair(a: Vetor, b: Vetor): Vetor {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function norma(a: Vetor): number {
  return Math.hypot(a[0], a[1], a[2]);
}

export function produtoExterno(a: Vetor, b: Vetor): Vetor {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export function produtoInterno(a: Vetor, b: Vetor): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export interface ElementosOrbitais {
  /** Semieixo maior em UA. Negativo numa trajetória hiperbólica. */
  semieixo: number;
  /** Excentricidade. Abaixo de 1 é uma elipse fechada, acima é uma fuga. */
  excentricidade: number;
  /** Inclinação em graus face ao plano da eclíptica. */
  inclinacao: number;
  /** Período orbital em dias, ou null se a órbita não for fechada. */
  periodo: number | null;
  /** Distância mínima ao corpo central, em UA. */
  periastro: number;
  /** Distância máxima, em UA, ou null numa trajetória aberta. */
  apoastro: number | null;
  /** Verdadeiro quando o corpo tem energia suficiente para nunca mais voltar. */
  escapa: boolean;
}

/**
 * Converte um vetor de estado nos elementos orbitais clássicos.
 *
 * É esta função que responde à pergunta central de vários cenários: depois de
 * mexer na massa do Sol ou na velocidade de um planeta, a órbita ainda é
 * fechada, ou o corpo vai-se embora para sempre?
 */
export function elementosOrbitais(
  posicaoRelativa: Vetor,
  velocidadeRelativa: Vetor,
  massaCentral: number,
  massaCorpo = 0
): ElementosOrbitais | null {
  const mu = G * (massaCentral + massaCorpo);
  if (mu <= 0) return null;

  const r = norma(posicaoRelativa);
  const v = norma(velocidadeRelativa);
  if (r === 0) return null;

  const energia = (v * v) / 2 - mu / r;
  const semieixo = -mu / (2 * energia);

  const h = produtoExterno(posicaoRelativa, velocidadeRelativa);
  const hMag = norma(h);

  const vxh = produtoExterno(velocidadeRelativa, h);
  const eVec: Vetor = [
    vxh[0] / mu - posicaoRelativa[0] / r,
    vxh[1] / mu - posicaoRelativa[1] / r,
    vxh[2] / mu - posicaoRelativa[2] / r,
  ];
  const excentricidade = norma(eVec);
  const escapa = excentricidade >= 1 || energia >= 0;

  return {
    semieixo,
    excentricidade,
    inclinacao: hMag > 0 ? (Math.acos(Math.min(1, Math.max(-1, h[2] / hMag))) * 180) / Math.PI : 0,
    periodo: escapa ? null : 2 * Math.PI * Math.sqrt(Math.pow(semieixo, 3) / mu),
    periastro: Math.abs(semieixo * (1 - excentricidade)),
    apoastro: escapa ? null : semieixo * (1 + excentricidade),
    escapa,
  };
}

/** Velocidade de escape a uma dada distância de um corpo, em UA/dia. */
export function velocidadeDeEscape(massaCentral: number, distanciaUa: number): number {
  if (distanciaUa <= 0) return Infinity;
  return Math.sqrt((2 * G * massaCentral) / distanciaUa);
}

// ------------------------------------------------------------------- tempo

/** Converte o tempo de simulação, em dias desde a época, numa data do calendário. */
export function dataDaSimulacao(dias: number): Date {
  const jd = JD_EPOCA + dias;
  return new Date((jd - JD_UNIX) * SEGUNDOS_POR_DIA * 1000);
}

const FORMATO_DATA = new Intl.DateTimeFormat('pt-PT', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

export function formatarData(dias: number): string {
  const d = dataDaSimulacao(dias);
  const ano = d.getUTCFullYear();
  // Datas fora do intervalo suportado pelo Intl aparecem como ano puro.
  if (ano < -270000 || ano > 270000) return `ano ${ano.toLocaleString('pt-PT')}`;
  return FORMATO_DATA.format(d);
}

/** Escreve uma duração em dias de forma legível, escolhendo a unidade adequada. */
export function formatarDuracao(dias: number): string {
  const abs = Math.abs(dias);
  if (abs < 1 / 1440) return `${(dias * 86400).toFixed(1)} s`;
  if (abs < 1 / 24) return `${(dias * 1440).toFixed(1)} min`;
  if (abs < 1) {
    const horas = Math.floor(dias * 24);
    const minutos = Math.round((dias * 24 - horas) * 60);
    return `${horas} h ${minutos.toString().padStart(2, '0')} min`;
  }
  if (abs < 60) return `${dias.toFixed(1)} dias`;
  if (abs < 730) return `${(dias / 30.44).toFixed(1)} meses`;
  return `${(dias / 365.25).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} anos`;
}

/** Escreve uma distância em UA, acrescentando a conversão para quilómetros quando é pequena. */
export function formatarDistancia(ua: number): string {
  if (ua < 0.001) return `${(ua * 1.495978707e8).toLocaleString('pt-PT', { maximumFractionDigits: 0 })} km`;
  if (ua < 100) return `${ua.toFixed(3)} UA`;
  return `${ua.toLocaleString('pt-PT', { maximumFractionDigits: 1 })} UA`;
}
