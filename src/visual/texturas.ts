import * as THREE from 'three';
import type { TipoCorpo } from '../fisica/tipos';

/** Gerador pseudoaleatório determinista, para que cada corpo tenha sempre o mesmo aspeto. */
function semente(valor: number): () => number {
  let a = valor >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashTexto(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function ajustarLuminancia(cor: string, fator: number): string {
  const c = new THREE.Color(cor);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l * fator)));
  return `#${c.getHexString()}`;
}

/**
 * Constrói a textura de superfície de um corpo por desenho procedimental.
 *
 * Evita ficheiros de imagem, o que mantém o projeto leve e sem dependências
 * externas: gigantes gasosos ganham bandas horizontais, corpos rochosos ganham
 * crateras e manchas, e a Terra ganha continentes e calotes polares.
 */
export function texturaCorpo(id: string, cor: string, tipo: TipoCorpo): THREE.Texture {
  const largura = 1024;
  const altura = 512;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d')!;
  const aleatorio = semente(hashTexto(id));

  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, largura, altura);

  if (tipo === 'estrela' || tipo === 'intruso') {
    for (let i = 0; i < 900; i++) {
      const r = 12 + aleatorio() * 55;
      ctx.globalAlpha = 0.05 + aleatorio() * 0.12;
      ctx.fillStyle = aleatorio() > 0.4 ? ajustarLuminancia(cor, 1.5) : ajustarLuminancia(cor, 0.65);
      ctx.beginPath();
      ctx.arc(aleatorio() * largura, aleatorio() * altura, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return finalizar(canvas);
  }

  const gasoso = id === 'jupiter' || id === 'saturno' || id === 'urano' || id === 'neptuno';

  if (gasoso) {
    let y = 0;
    while (y < altura) {
      const espessura = 6 + aleatorio() * 34;
      const desvio = 0.75 + aleatorio() * 0.5;
      ctx.fillStyle = ajustarLuminancia(cor, desvio);
      ctx.globalAlpha = 0.75;
      ctx.fillRect(0, y, largura, espessura);
      y += espessura;
    }
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 40; i++) {
      const cy = aleatorio() * altura;
      ctx.fillStyle = ajustarLuminancia(cor, 0.8 + aleatorio() * 0.6);
      ctx.beginPath();
      ctx.ellipse(aleatorio() * largura, cy, 20 + aleatorio() * 90, 5 + aleatorio() * 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (id === 'jupiter') {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#a34a32';
      ctx.beginPath();
      ctx.ellipse(largura * 0.62, altura * 0.63, 74, 32, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return finalizar(canvas);
  }

  if (id === 'terra') {
    ctx.fillStyle = '#1c5c99';
    ctx.fillRect(0, 0, largura, altura);
    ctx.fillStyle = '#2f7a3f';
    for (let i = 0; i < 26; i++) {
      const cx = aleatorio() * largura;
      const cy = altura * 0.15 + aleatorio() * altura * 0.7;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const lados = 7 + Math.floor(aleatorio() * 6);
      for (let k = 0; k < lados; k++) {
        const ang = (k / lados) * Math.PI * 2;
        const raio = 22 + aleatorio() * 70;
        ctx.lineTo(cx + Math.cos(ang) * raio, cy + Math.sin(ang) * raio * 0.62);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#8a7a4f';
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse(aleatorio() * largura, altura * 0.3 + aleatorio() * altura * 0.4, 18 + aleatorio() * 40, 10 + aleatorio() * 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#eef4f8';
    ctx.fillRect(0, 0, largura, 26);
    ctx.fillRect(0, altura - 30, largura, 30);
    return finalizar(canvas);
  }

  for (let i = 0; i < 2600; i++) {
    const r = 2 + aleatorio() * 26;
    ctx.globalAlpha = 0.06 + aleatorio() * 0.18;
    ctx.fillStyle = ajustarLuminancia(cor, 0.6 + aleatorio() * 0.8);
    ctx.beginPath();
    ctx.arc(aleatorio() * largura, aleatorio() * altura, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return finalizar(canvas);
}

function finalizar(canvas: HTMLCanvasElement): THREE.Texture {
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  textura.wrapS = THREE.RepeatWrapping;
  return textura;
}

/** Disco luminoso usado como halo do Sol e como ponto visível a grande distância. */
export function texturaBrilho(): THREE.Texture {
  const tamanho = 256;
  const canvas = document.createElement('canvas');
  canvas.width = tamanho;
  canvas.height = tamanho;
  const ctx = canvas.getContext('2d')!;
  const gradiente = ctx.createRadialGradient(
    tamanho / 2,
    tamanho / 2,
    0,
    tamanho / 2,
    tamanho / 2,
    tamanho / 2
  );
  gradiente.addColorStop(0, 'rgba(255,255,255,1)');
  gradiente.addColorStop(0.18, 'rgba(255,255,255,0.85)');
  gradiente.addColorStop(0.4, 'rgba(255,255,255,0.28)');
  gradiente.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, tamanho, tamanho);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

/** Faixa de anéis com divisões, aplicada radialmente ao anel de Saturno. */
export function texturaAneis(): THREE.Texture {
  const largura = 512;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  const aleatorio = semente(9137);

  for (let x = 0; x < largura; x++) {
    const t = x / largura;
    let alfa = 0.75;
    // Divisão de Cassini, a falha larga e escura visível da Terra.
    if (t > 0.56 && t < 0.63) alfa = 0.08;
    if (t < 0.08 || t > 0.97) alfa = 0;
    alfa *= 0.72 + aleatorio() * 0.28;
    const luz = 190 + Math.floor(aleatorio() * 60);
    ctx.fillStyle = `rgba(${luz}, ${luz - 22}, ${luz - 62}, ${alfa})`;
    ctx.fillRect(x, 0, 1, 1);
  }
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}
