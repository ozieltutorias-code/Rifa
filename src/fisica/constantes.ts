/**
 * Sistema de unidades da simulação.
 *
 * Trabalhamos em unidades astronómicas (UA), dias e massas solares (M☉).
 * É a escolha habitual em mecânica celeste: mantém todos os números perto de 1,
 * o que reduz muito o erro de arredondamento em vírgula flutuante quando
 * comparado com metros, segundos e quilogramas.
 */

/** Constante gravitacional de Gauss ao quadrado: UA³ · M☉⁻¹ · dia⁻². */
export const G = 2.9591220828559115e-4;

/** Velocidade da luz em UA por dia. Define o atraso da gravidade e da luz. */
export const C_LUZ = 173.144632674240;

/** Quilómetros numa unidade astronómica. */
export const KM_POR_UA = 1.495978707e8;

/** Segundos num dia. */
export const SEGUNDOS_POR_DIA = 86400;

/** Massa do Sol em quilogramas, para converter valores para unidades do dia a dia. */
export const MASSA_SOLAR_KG = 1.98847e30;

/** Constante de Stefan-Boltzmann, W · m⁻² · K⁻⁴. */
export const STEFAN_BOLTZMANN = 5.670374419e-8;

/** Constante solar: fluxo recebido a 1 UA do Sol, em W · m⁻². */
export const CONSTANTE_SOLAR = 1361;

/** Dia juliano correspondente à época dos dados iniciais (2025-01-01 00:00 TDB). */
export const JD_EPOCA = 2460676.5;

/** Dia juliano de 1970-01-01 00:00, usado para converter para datas do calendário. */
export const JD_UNIX = 2440587.5;

/** Converte uma velocidade de UA/dia para km/s. */
export function uaPorDiaParaKmPorSegundo(v: number): number {
  return (v * KM_POR_UA) / SEGUNDOS_POR_DIA;
}

/** Converte um raio de quilómetros para UA. */
export function kmParaUa(km: number): number {
  return km / KM_POR_UA;
}
