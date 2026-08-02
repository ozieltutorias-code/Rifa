import { CONSTANTE_SOLAR, SEGUNDOS_POR_DIA, STEFAN_BOLTZMANN } from './constantes';

/**
 * Temperatura de equilíbrio de um corpo sem atmosfera, em kelvin.
 *
 * Resulta de igualar a energia solar absorvida à energia reemitida como
 * radiação térmica. Não inclui efeito de estufa, por isso dá 255 K para a Terra
 * em vez dos 288 K reais — a diferença é precisamente o aquecimento causado pela
 * nossa atmosfera.
 */
export function temperaturaEquilibrio(distanciaUa: number, albedo: number): number {
  if (distanciaUa <= 0) return 0;
  const fluxo = CONSTANTE_SOLAR / (distanciaUa * distanciaUa);
  return Math.pow((fluxo * (1 - albedo)) / (4 * STEFAN_BOLTZMANN), 0.25);
}

/** Fluxo solar recebido a uma dada distância, em múltiplos do que a Terra recebe. */
export function fluxoRelativoATerra(distanciaUa: number): number {
  if (distanciaUa <= 0) return 0;
  return 1 / (distanciaUa * distanciaUa);
}

// ------------------------------------------------------ arrefecimento da Terra

/**
 * Modelo de duas camadas para o arrefecimento da Terra sem Sol.
 *
 * Camada rápida: atmosfera, solo superficial e gelo, que é o que os termómetros
 * medem. Camada lenta: a camada de mistura dos oceanos, um reservatório de calor
 * enorme que vai alimentando a superfície enquanto arrefece.
 *
 * É deliberadamente simples: ignora o calor latente da formação de gelo, a
 * circulação atmosférica e a diferença entre continentes e oceanos. Serve para
 * mostrar as ordens de grandeza certas — dias para descer abaixo de zero, anos
 * para atingir centenas de graus negativos — e não para prever valores exatos.
 */
const C_SUPERFICIE = 6.0e6; // J · m⁻² · K⁻¹, atmosfera mais pele do solo
const C_OCEANO = 2.05e8; // J · m⁻² · K⁻¹, camada de mistura oceânica
const ACOPLAMENTO = 10; // W · m⁻² · K⁻¹, troca de calor entre oceano e superfície
const FLUXO_GEOTERMICO = 0.087; // W · m⁻², calor que sobe do interior do planeta
const T_INICIAL = 288.15; // K, média global atual

interface AmostraTermica {
  dias: number;
  superficie: number;
  oceano: number;
}

/** Curva pré-calculada uma única vez, com espaçamento crescente no tempo. */
const CURVA: AmostraTermica[] = (() => {
  const amostras: AmostraTermica[] = [{ dias: 0, superficie: T_INICIAL, oceano: T_INICIAL }];
  let t = 0;
  let ts = T_INICIAL;
  let to = T_INICIAL;
  const limite = 300 * 365.25 * SEGUNDOS_POR_DIA;

  while (t < limite) {
    // O passo tem de ficar bem abaixo da constante de tempo da camada de
    // superfície, senão a integração explícita entra em oscilação divergente.
    const tau = C_SUPERFICIE / (4 * STEFAN_BOLTZMANN * ts * ts * ts + ACOPLAMENTO);
    const dt = Math.min(Math.max(t / 400, 30), 0.3 * tau);

    const troca = ACOPLAMENTO * (to - ts);
    const emitido = STEFAN_BOLTZMANN * ts * ts * ts * ts;
    ts += ((troca - emitido) * dt) / C_SUPERFICIE;
    to += ((FLUXO_GEOTERMICO - troca) * dt) / C_OCEANO;
    ts = Math.min(Math.max(ts, 3), T_INICIAL);
    to = Math.min(Math.max(to, 3), T_INICIAL);
    t += dt;
    amostras.push({ dias: t / SEGUNDOS_POR_DIA, superficie: ts, oceano: to });
  }
  return amostras;
})();

/** Temperatura média à superfície da Terra, em kelvin, ao fim de N dias sem Sol. */
export function temperaturaSemSol(dias: number): { superficie: number; oceano: number } {
  if (dias <= 0) return { superficie: T_INICIAL, oceano: T_INICIAL };

  let baixo = 0;
  let alto = CURVA.length - 1;
  while (alto - baixo > 1) {
    const meio = (baixo + alto) >> 1;
    if (CURVA[meio].dias <= dias) baixo = meio;
    else alto = meio;
  }
  const a = CURVA[baixo];
  const b = CURVA[alto];
  if (b.dias === a.dias) return { superficie: a.superficie, oceano: a.oceano };
  const f = Math.min(1, (dias - a.dias) / (b.dias - a.dias));
  return {
    superficie: a.superficie + (b.superficie - a.superficie) * f,
    oceano: a.oceano + (b.oceano - a.oceano) * f,
  };
}

/** Descrição do estado da água e das suas consequências a uma dada temperatura. */
export function estadoDoMundo(kelvin: number): string {
  const c = kelvin - 273.15;
  if (c > 10) return 'Ainda quente. A inércia térmica da atmosfera segura os primeiros dias.';
  if (c > 0) return 'Geadas globais. As culturas agrícolas colapsam nas primeiras semanas.';
  if (c > -30)
    return 'Superfície dos oceanos a congelar. A camada de gelo isola a água líquida por baixo.';
  if (c > -90)
    return 'Gelo com dezenas de metros de espessura. Só sobreviveria vida junto a fontes hidrotermais.';
  if (c > -180) return 'O dióxido de carbono da atmosfera começa a precipitar como neve seca.';
  return 'O azoto da atmosfera liquefaz-se e chove. A atmosfera desaparece para o solo.';
}

export function kelvinParaCelsius(k: number): number {
  return k - 273.15;
}
