export const ASPECT_RATIOS = ["16:9", "9:16", "1:1", "4:3", "3:4"] as const;
export type AspectRatio = (typeof ASPECT_RATIOS)[number];

export const MOTION_PRESETS = [
  "zoom-in",
  "zoom-out",
  "pan-left",
  "pan-right",
  "orbit",
  "drift",
  "pulse",
] as const;
export type MotionPreset = (typeof MOTION_PRESETS)[number];

export type JobKind = "image" | "video";
export type JobStatus = "queued" | "running" | "done" | "failed";

export interface GenerationRequest {
  prompt: string;
  negativePrompt?: string;
  kind: JobKind;
  aspect: AspectRatio;
  motion: MotionPreset;
  durationSec: number;
  fps: number;
  seed?: number;
  /** When set, skips image generation and animates an existing asset instead. */
  sourceAssetId?: string;
}

export interface Job {
  id: string;
  createdAt: number;
  updatedAt: number;
  status: JobStatus;
  /** 0..1 */
  progress: number;
  stage: string;
  error?: string;
  request: GenerationRequest;
  assetId?: string;
}

export interface Asset {
  id: string;
  jobId: string;
  createdAt: number;
  kind: JobKind;
  prompt: string;
  aspect: AspectRatio;
  width: number;
  height: number;
  imageFile: string;
  videoFile?: string;
  durationSec?: number;
  fps?: number;
  motion?: MotionPreset;
  seed: number;
  imageProvider: string;
  videoProvider?: string;
}

export interface ProviderStatus {
  id: string;
  label: string;
  kind: "image" | "video";
  available: boolean;
  /** Env var that unlocks the provider, when it needs credentials. */
  requires?: string;
  active: boolean;
}

export const ASPECT_DIMENSIONS: Record<AspectRatio, { width: number; height: number }> = {
  "16:9": { width: 1280, height: 720 },
  "9:16": { width: 720, height: 1280 },
  "1:1": { width: 1024, height: 1024 },
  "4:3": { width: 1152, height: 864 },
  "3:4": { width: 864, height: 1152 },
};

export const MOTION_LABELS: Record<MotionPreset, string> = {
  "zoom-in": "Aproximar",
  "zoom-out": "Afastar",
  "pan-left": "Panorâmica ←",
  "pan-right": "Panorâmica →",
  orbit: "Órbita",
  drift: "Deriva",
  pulse: "Pulso",
};

export const MIN_DURATION = 2;
export const MAX_DURATION = 12;
export const MIN_FPS = 12;
export const MAX_FPS = 30;
