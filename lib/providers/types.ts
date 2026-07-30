import type { MotionPreset } from "../types";

export interface ImageGenInput {
  prompt: string;
  negativePrompt?: string;
  width: number;
  height: number;
  seed: number;
}

export interface ImageGenOutput {
  data: Buffer;
  providerId: string;
}

export interface VideoGenInput {
  prompt: string;
  negativePrompt?: string;
  /** PNG bytes of the first frame. */
  image: Buffer;
  width: number;
  height: number;
  durationSec: number;
  fps: number;
  motion: MotionPreset;
  seed: number;
  /** Called with 0..1 by providers that can report render progress. */
  onProgress?: (ratio: number) => void;
}

export interface VideoGenOutput {
  data: Buffer;
  providerId: string;
}

interface ProviderBase {
  id: string;
  label: string;
  /** Env var that unlocks the provider, when credentials are needed. */
  requires?: string;
  isAvailable(): boolean;
}

export interface ImageProvider extends ProviderBase {
  kind: "image";
  generate(input: ImageGenInput): Promise<ImageGenOutput>;
}

export interface VideoProvider extends ProviderBase {
  kind: "video";
  generate(input: VideoGenInput): Promise<VideoGenOutput>;
}
