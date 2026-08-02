import * as THREE from 'three';
import type { TipoCorpo } from '../fisica/tipos';

/**
 * Mapas de superfície reais (baseados em dados públicos da NASA / Solar System
 * Scope, redistribuídos pelo pacote threex.planets). Se o ficheiro falhar a
 * carregar, cai no gerador procedimental antigo para a app nunca ficar sem pele.
 */
const MAPAS: Record<string, string> = {
  sol: 'texturas/sun.jpg',
  mercurio: 'texturas/mercurio.jpg',
  venus: 'texturas/venus.jpg',
  terra: 'texturas/terra.jpg',
  lua: 'texturas/lua.jpg',
  marte: 'texturas/marte.jpg',
  jupiter: 'texturas/jupiter.jpg',
  saturno: 'texturas/saturno.jpg',
  urano: 'texturas/urano.jpg',
  neptuno: 'texturas/neptuno.jpg',
};

const MAPA_NUVENS = 'texturas/nuvens.jpg';
const MAPA_ANEIS = 'texturas/aneis.png';

const carregador = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();
let aCarregar: Promise<void> | null = null;

function preparar(textura: THREE.Texture): THREE.Texture {
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  textura.wrapS = THREE.RepeatWrapping;
  return textura;
}

function carregarUma(caminho: string): Promise<THREE.Texture | null> {
  if (cache.has(caminho)) return Promise.resolve(cache.get(caminho)!);
  return new Promise((resolver) => {
    carregador.load(
      caminho,
      (t) => {
        preparar(t);
        cache.set(caminho, t);
        resolver(t);
      },
      undefined,
      () => resolver(null)
    );
  });
}

/** Pré-carrega todos os mapas para a primeira cena já nascer com aspeto real. */
export function carregarTexturasReais(): Promise<void> {
  if (aCarregar) return aCarregar;
  const caminhos = [...Object.values(MAPAS), MAPA_NUVENS, MAPA_ANEIS];
  aCarregar = Promise.all(caminhos.map(carregarUma)).then(() => undefined);
  return aCarregar;
}

export function texturaCorpo(id: string, cor: string, tipo: TipoCorpo): THREE.Texture {
  const caminho = MAPAS[id];
  if (caminho && cache.has(caminho)) return cache.get(caminho)!;
  return texturaProcedimental(id, cor, tipo);
}

export function texturaNuvens(): THREE.Texture | null {
  return cache.get(MAPA_NUVENS) ?? null;
}

export function texturaAneis(): THREE.Texture {
  const real = cache.get(MAPA_ANEIS);
  if (real) {
    // O ficheiro de origem é uma faixa colorida; convertemos numa textura com
    // transparência nas falhas para os anéis de Saturno não parecerem um disco sólido.
    return aneisComAlfa(real);
  }
  return aneisProcedimentais();
}

const cacheAneisAlfa = new WeakMap<THREE.Texture, THREE.Texture>();

function aneisComAlfa(fonte: THREE.Texture): THREE.Texture {
  const ja = cacheAneisAlfa.get(fonte);
  if (ja) return ja;

  const imagem = fonte.image as HTMLImageElement | ImageBitmap | undefined;
  const largura = 512;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = 1;
  const ctx = canvas.getContext('2d')!;

  if (imagem) {
    ctx.drawImage(imagem as CanvasImageSource, 0, 0, largura, 1);
    const dados = ctx.getImageData(0, 0, largura, 1);
    for (let x = 0; x < largura; x++) {
      const i = x * 4;
      const t = x / largura;
      let alfa = (dados.data[i] + dados.data[i + 1] + dados.data[i + 2]) / 255 / 3;
      if (t > 0.56 && t < 0.63) alfa *= 0.08; // divisão de Cassini
      if (t < 0.05 || t > 0.97) alfa = 0;
      dados.data[i + 3] = Math.min(255, Math.floor(alfa * 255));
    }
    ctx.putImageData(dados, 0, 0);
  }

  const textura = preparar(new THREE.CanvasTexture(canvas));
  cacheAneisAlfa.set(fonte, textura);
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
  gradiente.addColorStop(0.18, 'rgba(255,255,255,0.9)');
  gradiente.addColorStop(0.42, 'rgba(255,220,140,0.35)');
  gradiente.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, tamanho, tamanho);
  return preparar(new THREE.CanvasTexture(canvas));
}

// ---------------------------------------------------------------- procedimental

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

function texturaProcedimental(id: string, cor: string, tipo: TipoCorpo): THREE.Texture {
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
    return preparar(new THREE.CanvasTexture(canvas));
  }

  const gasoso = id === 'jupiter' || id === 'saturno' || id === 'urano' || id === 'neptuno';
  if (gasoso) {
    let y = 0;
    while (y < altura) {
      const espessura = 6 + aleatorio() * 34;
      ctx.fillStyle = ajustarLuminancia(cor, 0.75 + aleatorio() * 0.5);
      ctx.globalAlpha = 0.75;
      ctx.fillRect(0, y, largura, espessura);
      y += espessura;
    }
    ctx.globalAlpha = 1;
    return preparar(new THREE.CanvasTexture(canvas));
  }

  for (let i = 0; i < 2200; i++) {
    const r = 2 + aleatorio() * 24;
    ctx.globalAlpha = 0.06 + aleatorio() * 0.18;
    ctx.fillStyle = ajustarLuminancia(cor, 0.6 + aleatorio() * 0.8);
    ctx.beginPath();
    ctx.arc(aleatorio() * largura, aleatorio() * altura, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return preparar(new THREE.CanvasTexture(canvas));
}

function aneisProcedimentais(): THREE.Texture {
  const largura = 512;
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  const aleatorio = semente(9137);
  for (let x = 0; x < largura; x++) {
    const t = x / largura;
    let alfa = 0.75;
    if (t > 0.56 && t < 0.63) alfa = 0.08;
    if (t < 0.08 || t > 0.97) alfa = 0;
    alfa *= 0.72 + aleatorio() * 0.28;
    const luz = 190 + Math.floor(aleatorio() * 60);
    ctx.fillStyle = `rgba(${luz}, ${luz - 22}, ${luz - 62}, ${alfa})`;
    ctx.fillRect(x, 0, 1, 1);
  }
  return preparar(new THREE.CanvasTexture(canvas));
}
