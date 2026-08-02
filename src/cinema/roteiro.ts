/**
 * Roteiros das cutscenes.
 *
 * Cada cenário tem um prompt escrito para o Google Veo (ou modelos semelhantes)
 * e um plano de câmara 3D que corre sempre, mesmo sem chave de API. Quando a
 * chave existe e a geração termina, o vídeo gerado substitui o plano 3D.
 */

export interface KeyframeCamara {
  /** Progresso da cutscene, de 0 a 1. */
  t: number;
  /** Corpo que a câmara olha, ou null para o baricentro. */
  olhar: string | null;
  /** Distância ao alvo, em UA. */
  distancia: number;
  /** Elevação acima do plano da eclíptica, em graus. */
  elevacao: number;
  /** Ângulo à volta do alvo, em graus. */
  azimute: number;
  /** Texto mostrado no canto do ecrã neste momento. */
  legenda?: string;
}

export interface Cutscene {
  id: string;
  /** Cenário a que esta cutscene pertence. */
  cenario: string;
  titulo: string;
  duracaoSegundos: number;
  /** Prompt otimizado para o Google Veo 3.1. */
  promptVeo: string;
  /** Plano de câmara usado quando não há vídeo gerado. */
  keyframes: KeyframeCamara[];
  /** Ficheiro local opcional, se já tiver sido gerado e guardado em public/. */
  videoLocal?: string;
}

export const CUTSCENES: readonly Cutscene[] = [
  {
    id: 'intro-real',
    cenario: 'real',
    titulo: 'Sistema Solar',
    duracaoSegundos: 9,
    promptVeo:
      'Cinematic slow drone shot through a scientifically accurate Solar System, ' +
      'photorealistic planets with NASA-quality surface detail, the Sun glowing with ' +
      'corona, Earth with blue atmosphere and thin clouds, Saturn with delicate rings, ' +
      'soft volumetric light, deep black space with Milky Way, 24mm lens, IMAX, ' +
      'no text, no UI, no people',
    keyframes: [
      { t: 0, olhar: null, distancia: 55, elevacao: 28, azimute: -40, legenda: 'O Sistema Solar, tal como é' },
      { t: 0.35, olhar: 'jupiter', distancia: 6, elevacao: 18, azimute: 20, legenda: 'Júpiter, o maior planeta' },
      { t: 0.65, olhar: 'terra', distancia: 0.08, elevacao: 22, azimute: 80, legenda: 'A Terra e a Lua' },
      { t: 1, olhar: null, distancia: 14, elevacao: 35, azimute: 120, legenda: 'Tudo a orbitar o baricentro' },
    ],
  },
  {
    id: 'sem-sol',
    cenario: 'sem-sol',
    titulo: 'O Sol desaparece',
    duracaoSegundos: 10,
    promptVeo:
      'Photorealistic cinematic sequence of Earth in deep space as the Sun suddenly ' +
      'vanishes, last golden sunlight leaving the planet, darkness expanding outward ' +
      'at the speed of light, Moon still orbiting Earth, cold blue twilight turning to ' +
      'absolute black, scientifically grounded, no explosions, no text, dramatic silence',
    keyframes: [
      { t: 0, olhar: 'sol', distancia: 3.5, elevacao: 12, azimute: 0, legenda: 'O Sol, ainda a brilhar' },
      { t: 0.25, olhar: 'terra', distancia: 0.12, elevacao: 18, azimute: 40, legenda: 'A Terra ainda não sabe de nada' },
      { t: 0.55, olhar: 'terra', distancia: 0.05, elevacao: 8, azimute: 90, legenda: '8 minutos e 20 segundos depois…' },
      { t: 1, olhar: 'terra', distancia: 2.5, elevacao: 25, azimute: 160, legenda: 'Em linha reta, para o interstellar' },
    ],
  },
  {
    id: 'sol-metade',
    cenario: 'sol-metade',
    titulo: 'Metade da massa',
    duracaoSegundos: 8,
    promptVeo:
      'Cinematic wide shot of the Solar System with a dimmer, less massive Sun, ' +
      'planetary orbits stretching into long ellipses, Earth drifting farther away, ' +
      'photorealistic, scientific visualization style, no text',
    keyframes: [
      { t: 0, olhar: 'sol', distancia: 4, elevacao: 20, azimute: -30 },
      { t: 0.5, olhar: 'terra', distancia: 1.2, elevacao: 30, azimute: 60, legenda: 'Órbitas a abrir-se' },
      { t: 1, olhar: null, distancia: 35, elevacao: 40, azimute: 140, legenda: 'No limiar da fuga' },
    ],
  },
  {
    id: 'estrela-intrusa',
    cenario: 'estrela-intrusa',
    titulo: 'Estrela intrusa',
    duracaoSegundos: 9,
    promptVeo:
      'A red dwarf star approaches the Solar System from below the ecliptic plane, ' +
      'cinematic scientifically accurate astronomy visualization, outer planets ' +
      'perturbed, dramatic scale, photorealistic, no text, no spaceships',
    keyframes: [
      { t: 0, olhar: null, distancia: 50, elevacao: -15, azimute: -90, legenda: 'Algo aproxima-se' },
      { t: 0.45, olhar: 'intruso', distancia: 8, elevacao: 10, azimute: 0, legenda: 'Meia massa solar, a 20 km/s' },
      { t: 1, olhar: 'jupiter', distancia: 10, elevacao: 25, azimute: 70, legenda: 'O sistema a abanar' },
    ],
  },
  {
    id: 'terra-escapa',
    cenario: 'terra-escapa',
    titulo: 'A Terra foge',
    duracaoSegundos: 8,
    promptVeo:
      'Earth leaving the Solar System on a hyperbolic trajectory, Sun shrinking in ' +
      'the distance, Moon still bound to Earth, photorealistic cinematic space shot, ' +
      'cold light, no text',
    keyframes: [
      { t: 0, olhar: 'terra', distancia: 0.1, elevacao: 15, azimute: 0, legenda: 'Velocidade de escape' },
      { t: 0.5, olhar: 'terra', distancia: 1.5, elevacao: 20, azimute: 90 },
      { t: 1, olhar: 'terra', distancia: 12, elevacao: 30, azimute: 180, legenda: 'Um planeta errante' },
    ],
  },
];

export function cutsceneDoCenario(cenarioId: string): Cutscene | undefined {
  return CUTSCENES.find((c) => c.cenario === cenarioId);
}
