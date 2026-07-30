import sharp from "sharp";
import type { ImageGenInput, ImageGenOutput, ImageProvider } from "./types";

/** Deterministic 32-bit PRNG so the same prompt + seed always paints the same frame. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const round = (value: number) => Math.round(value * 100) / 100;

interface Palette {
  sky: number;
  glow: number;
  accent: number;
}

/**
 * Hand-tuned moods so the offline frames read as scenes instead of colour mush.
 * The first mood whose words appear in the prompt wins, so ordering matters:
 * time of day beats setting ("praia ao pôr do sol" is a sunset, not open water).
 */
const MOODS = [
  {
    name: "crepúsculo",
    sky: 268,
    glow: 12,
    accent: 190,
    words: ["por do sol", "entardecer", "crepusculo", "anoitecer", "sunset", "dusk", "golden hour"],
  },
  {
    name: "amanhecer",
    sky: 214,
    glow: 32,
    accent: 340,
    words: ["amanhecer", "alvorada", "nascer do sol", "manha", "sunrise", "dawn", "morning"],
  },
  {
    name: "noite polar",
    sky: 232,
    glow: 158,
    accent: 280,
    words: ["noite", "madrugada", "aurora", "boreal", "estrelado", "night", "aurora borealis"],
  },
  {
    name: "deserto",
    sky: 24,
    glow: 44,
    accent: 340,
    words: ["deserto", "duna", "areia", "arido", "desert", "dune", "sand"],
  },
  {
    name: "submerso",
    sky: 196,
    glow: 172,
    accent: 264,
    words: ["submerso", "submarino", "subaquatico", "coral", "medusa", "underwater", "reef"],
  },
  {
    name: "neon",
    sky: 288,
    glow: 320,
    accent: 186,
    words: ["neon", "cyberpunk", "synthwave", "futurista", "holografico"],
  },
] as const;

function ridgeLine(
  rng: () => number,
  width: number,
  baseY: number,
  amplitude: number,
  steps: number,
): string {
  const points: string[] = [`-20,${round(baseY)}`];
  let y = baseY;
  for (let i = 0; i <= steps; i += 1) {
    const x = (-20 + (width + 40) * i) / steps;
    y += (rng() - 0.5) * amplitude;
    y = Math.max(baseY - amplitude * 2, Math.min(baseY + amplitude, y));
    points.push(`${round(x)},${round(y)}`);
  }
  return `${points.join(" ")} ${width + 20},${round(baseY * 2)} -20,${round(baseY * 2)}`;
}

const SUBJECT_WORDS = [
  "mulher", "homem", "pessoa", "gente", "garota", "menina", "menino", "garoto", "criança",
  "casal", "figura", "silhueta", "dançarina", "surfista", "viajante",
  "woman", "man", "person", "people", "girl", "boy", "child", "couple", "figure", "silhouette",
];

const WATER_WORDS = [
  "praia", "mar", "oceano", "lago", "costa", "litoral", "onda", "maré", "baía", "porto",
  "beach", "sea", "ocean", "lake", "shore", "coast", "wave", "bay",
];

const matches = (prompt: string, words: string[]) => {
  const normalized = prompt
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  return words.some((word) =>
    new RegExp(`\\b${word.normalize("NFD").replace(/\p{Diacritic}/gu, "")}s?\\b`, "u").test(normalized),
  );
};

/** A standing figure in silhouette, so prompts about people are not rendered as empty landscapes. */
function figure(cx: number, groundY: number, tall: number, fill: string): string {
  const head = tall * 0.085;
  const headY = groundY - tall * 0.92;
  const shoulderY = headY + head * 1.9;
  const hemY = groundY - tall * 0.3;
  const shoulder = tall * 0.075;
  const hem = tall * 0.13;
  const leg = tall * 0.028;

  return `<g fill="${fill}">
    <ellipse cx="${round(cx)}" cy="${round(headY + head * 0.35)}" rx="${round(head * 1.15)}" ry="${round(head * 1.75)}" />
    <circle cx="${round(cx)}" cy="${round(headY)}" r="${round(head)}" />
    <path d="M ${round(cx - shoulder)} ${round(shoulderY)}
      Q ${round(cx)} ${round(shoulderY - head * 0.7)} ${round(cx + shoulder)} ${round(shoulderY)}
      L ${round(cx + hem)} ${round(hemY)}
      Q ${round(cx)} ${round(hemY + tall * 0.045)} ${round(cx - hem)} ${round(hemY)} Z" />
    <rect x="${round(cx - leg * 2.2)}" y="${round(hemY - 2)}" width="${round(leg * 1.6)}" height="${round(groundY - hemY + 2)}" />
    <rect x="${round(cx + leg * 0.6)}" y="${round(hemY - 2)}" width="${round(leg * 1.6)}" height="${round(groundY - hemY + 2)}" />
  </g>`;
}

function buildScene(prompt: string, seed: number, width: number, height: number): string {
  const rng = mulberry32(hashString(prompt) ^ (seed * 2654435761));
  const between = (min: number, max: number) => min + rng() * (max - min);
  const mood =
    MOODS.find((candidate) => matches(prompt, [...candidate.words])) ??
    MOODS[Math.floor(rng() * MOODS.length)];
  const palette: Palette = {
    sky: (mood.sky + between(-14, 14) + 360) % 360,
    glow: (mood.glow + between(-10, 10) + 360) % 360,
    accent: (mood.accent + between(-16, 16) + 360) % 360,
  };
  const hsl = (hue: number, saturation: number, lightness: number, alpha = 1) =>
    `hsla(${Math.round(hue)}, ${Math.round(saturation)}%, ${Math.round(lightness)}%, ${round(alpha)})`;

  const horizonY = between(0.62, 0.8) * height;
  const sunX = between(0.22, 0.78) * width;
  const sunY = horizonY - between(0.02, 0.18) * height;
  const sunR = between(0.05, 0.1) * Math.min(width, height);

  const clouds = Array.from({ length: 7 }, (_, index) => {
    const y = between(0.05, 0.9) * horizonY;
    const rx = between(0.14, 0.42) * width;
    const ry = between(0.012, 0.04) * height;
    const hue = index % 2 === 0 ? palette.glow : palette.accent;
    const proximity = 1 - Math.abs(y - sunY) / height;
    return `<ellipse cx="${round(between(0, 1) * width)}" cy="${round(y)}" rx="${round(rx)}" ry="${round(ry)}"
      fill="${hsl(hue, between(60, 90), between(55, 78), 0.1 + 0.28 * Math.max(0, proximity))}" />`;
  });

  const stars = Array.from({ length: 120 }, () => {
    const y = rng() ** 1.8 * horizonY;
    return `<circle cx="${round(rng() * width)}" cy="${round(y)}" r="${round(between(0.5, 1.9))}"
      fill="${hsl(palette.accent, 30, 96, between(0.15, 0.85) * (1 - y / horizonY))}" />`;
  });

  // Scattered highlights below the horizon read as a light path on water.
  const glimmer = Array.from({ length: 16 }, (_, index) => {
    const t = index / 15;
    const y = horizonY + t * (height - horizonY) * 0.95;
    const rx = sunR * (0.8 + 2.8 * t) * between(0.6, 1.2);
    const ry = Math.max(1, (height - horizonY) * 0.014 * between(0.5, 1.3));
    const cx = sunX + (rng() - 0.5) * sunR * 2.4 * t;
    return `<ellipse cx="${round(cx)}" cy="${round(y)}" rx="${round(rx)}" ry="${round(ry)}"
      fill="${hsl(palette.glow, 92, 74, 0.4 * (1 - t) ** 1.4)}" />`;
  });

  // A shoreline is flat; inland scenes get hills.
  const isWater = matches(prompt, WATER_WORDS);
  const ridges = [0, 1, 2].map((index) => {
    const baseY = horizonY + index * between(0.02, 0.05) * height;
    const amplitude = (isWater ? between(0.002, 0.006) : between(0.02, 0.05)) * height;
    const lightness = 16 - index * 4;
    return `<polygon points="${ridgeLine(rng, width, baseY, amplitude, 14)}"
      fill="${hsl(palette.sky, 45 - index * 8, lightness)}" />`;
  });

  const subject = (() => {
    if (!matches(prompt, SUBJECT_WORDS)) return "";
    const groundY = horizonY + (height - horizonY) * between(0.55, 0.8);
    const tall = Math.min((groundY - horizonY) * 3.6, height * 0.4);
    const side = rng() < 0.5 ? -1 : 1;
    // Kept away from the edges so a zooming camera never crops the subject.
    const cx = Math.min(
      width * 0.72,
      Math.max(width * 0.28, sunX + side * between(0.12, 0.24) * width),
    );
    const body = figure(cx, groundY, tall, hsl(palette.sky, 55, 5, 0.95));
    const mirrored = figure(cx, groundY, tall, hsl(palette.sky, 55, 8, 0.28));
    return `<g filter="url(#haze)" transform="translate(0 ${round(2 * groundY)}) scale(1 -1)">${mirrored}</g>${body}`;
  })();

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${hsl(palette.sky, 62, 7)}" />
      <stop offset="45%" stop-color="${hsl(palette.sky, 58, 20)}" />
      <stop offset="${round((horizonY / height) * 100)}%" stop-color="${hsl(palette.glow, 78, 56)}" />
      <stop offset="100%" stop-color="${hsl(palette.sky, 60, 9)}" />
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${hsl(palette.glow, 96, 82, 0.95)}" />
      <stop offset="35%" stop-color="${hsl(palette.glow, 92, 66, 0.42)}" />
      <stop offset="100%" stop-color="${hsl(palette.glow, 90, 60, 0)}" />
    </radialGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${hsl(palette.glow, 70, 60, 0.28)}" />
      <stop offset="100%" stop-color="${hsl(palette.glow, 70, 55, 0)}" />
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="50%" r="75%">
      <stop offset="52%" stop-color="rgba(0,0,0,0)" />
      <stop offset="100%" stop-color="rgba(0,0,0,0.62)" />
    </radialGradient>
    <filter id="haze" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="${round(Math.max(width, height) * 0.012)}" />
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="${seed % 9999}" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
  </defs>

  <rect width="100%" height="100%" fill="url(#sky)" />
  <g>${stars.join("")}</g>
  <circle cx="${round(sunX)}" cy="${round(sunY)}" r="${round(sunR * 5)}" fill="url(#halo)" />
  <circle cx="${round(sunX)}" cy="${round(sunY)}" r="${round(sunR)}" fill="${hsl(palette.glow, 100, 92, 0.96)}" />
  <g filter="url(#haze)">${clouds.join("")}</g>
  <g>${ridges.join("")}</g>
  <g filter="url(#haze)">${glimmer.join("")}</g>
  <rect x="0" y="${round(horizonY - height * 0.02)}" width="${width}" height="${round(height * 0.22)}"
    fill="url(#fog)" />
  ${subject}
  <rect width="100%" height="100%" filter="url(#grain)" opacity="0.1" />
  <rect width="100%" height="100%" fill="url(#vignette)" />
</svg>`;
}

/**
 * Offline fallback: paints a deterministic abstract frame from the prompt hash.
 * It is not a diffusion model — it exists so the full prompt → image → video
 * pipeline runs with zero credentials.
 */
export const localImageProvider: ImageProvider = {
  id: "local",
  kind: "image",
  label: "Local (arte procedural)",
  isAvailable: () => true,
  async generate({ prompt, width, height, seed }: ImageGenInput): Promise<ImageGenOutput> {
    const svg = buildScene(prompt, seed, width, height);
    const data = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
    return { data, providerId: "local" };
  },
};
