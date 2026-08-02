import * as THREE from 'three';
import type { CenaSolar } from '../visual/cena';
import type { Cutscene, KeyframeCamara } from './roteiro';

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function interpolarKeyframes(frames: KeyframeCamara[], t: number): KeyframeCamara {
  if (t <= frames[0].t) return frames[0];
  if (t >= frames[frames.length - 1].t) return frames[frames.length - 1];

  let i = 0;
  while (i < frames.length - 1 && frames[i + 1].t < t) i++;
  const a = frames[i];
  const b = frames[i + 1];
  const f = easeInOut((t - a.t) / Math.max(1e-6, b.t - a.t));

  // Interpola o azimute pelo caminho mais curto.
  let dAz = b.azimute - a.azimute;
  while (dAz > 180) dAz -= 360;
  while (dAz < -180) dAz += 360;

  return {
    t,
    olhar: f < 0.5 ? a.olhar : b.olhar,
    distancia: a.distancia + (b.distancia - a.distancia) * f,
    elevacao: a.elevacao + (b.elevacao - a.elevacao) * f,
    azimute: a.azimute + dAz * f,
    legenda: f < 0.5 ? a.legenda : b.legenda,
  };
}

function posicaoAPartirDoAlvo(
  alvo: THREE.Vector3,
  distancia: number,
  elevacao: number,
  azimute: number
): THREE.Vector3 {
  const el = (elevacao * Math.PI) / 180;
  const az = (azimute * Math.PI) / 180;
  return new THREE.Vector3(
    alvo.x + distancia * Math.cos(el) * Math.sin(az),
    alvo.y - distancia * Math.cos(el) * Math.cos(az),
    alvo.z + distancia * Math.sin(el)
  );
}

/**
 * Corre o plano de câmara de uma cutscene sobre a cena 3D.
 *
 * Devolve uma função para cancelar a meio. Em cada fotograma chama `aoLegenda`
 * com o texto do keyframe atual.
 */
export function reproduzirCinematografia(
  cena: CenaSolar,
  cutscene: Cutscene,
  aoLegenda: (texto: string | undefined) => void,
  aoTerminar: () => void
): () => void {
  cena.definirCinema(true);
  const inicio = performance.now();
  let quadro = 0;
  let cancelado = false;

  const passo = () => {
    if (cancelado) return;
    const t = Math.min(1, (performance.now() - inicio) / (cutscene.duracaoSegundos * 1000));
    const kf = interpolarKeyframes(cutscene.keyframes, t);
    const alvo =
      (kf.olhar ? cena.posicaoCorpo(kf.olhar) : null) ??
      cena.posicaoCorpo('sol') ??
      new THREE.Vector3(0, 0, 0);
    const pos = posicaoAPartirDoAlvo(alvo, kf.distancia, kf.elevacao, kf.azimute);
    cena.colocarCamara(pos, alvo);
    aoLegenda(kf.legenda);

    if (t < 1) {
      quadro = requestAnimationFrame(passo);
    } else {
      cena.definirCinema(false);
      aoTerminar();
    }
  };

  quadro = requestAnimationFrame(passo);
  return () => {
    cancelado = true;
    cancelAnimationFrame(quadro);
    cena.definirCinema(false);
  };
}
