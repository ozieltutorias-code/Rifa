import {
  ASPECT_RATIOS,
  MAX_DURATION,
  MAX_FPS,
  MIN_DURATION,
  MIN_FPS,
  MOTION_PRESETS,
  type AspectRatio,
  type GenerationRequest,
  type MotionPreset,
} from "./types";

export class ValidationError extends Error {}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function parseGenerationRequest(payload: unknown): GenerationRequest {
  if (typeof payload !== "object" || payload === null) {
    throw new ValidationError("Corpo da requisição inválido");
  }
  const body = payload as Record<string, unknown>;

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  const sourceAssetId = typeof body.sourceAssetId === "string" ? body.sourceAssetId : undefined;
  if (!prompt) throw new ValidationError("Escreva um prompt");
  if (prompt.length > 2000) throw new ValidationError("Prompt muito longo (máx. 2000 caracteres)");

  const kind = body.kind === "image" ? "image" : "video";
  const aspect = ASPECT_RATIOS.includes(body.aspect as AspectRatio)
    ? (body.aspect as AspectRatio)
    : "16:9";
  const motion = MOTION_PRESETS.includes(body.motion as MotionPreset)
    ? (body.motion as MotionPreset)
    : "zoom-in";

  const durationSec = clamp(Math.round(Number(body.durationSec ?? 5)) || 5, MIN_DURATION, MAX_DURATION);
  const fps = clamp(Math.round(Number(body.fps ?? 24)) || 24, MIN_FPS, MAX_FPS);

  const rawSeed = Number(body.seed);
  const seed = Number.isFinite(rawSeed) && rawSeed > 0 ? Math.floor(rawSeed) : undefined;

  const negativePrompt =
    typeof body.negativePrompt === "string" && body.negativePrompt.trim()
      ? body.negativePrompt.trim().slice(0, 500)
      : undefined;

  return { prompt, negativePrompt, kind, aspect, motion, durationSec, fps, seed, sourceAssetId };
}
