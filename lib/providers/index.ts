import { ffmpegVideoProvider } from "../render/ffmpeg";
import type { ProviderStatus } from "../types";
import { falImageProvider, falVideoProvider } from "./fal";
import { localImageProvider } from "./local";
import { openaiImageProvider, openaiVideoProvider } from "./openai";
import { replicateImageProvider, replicateVideoProvider } from "./replicate";
import type { ImageProvider, VideoProvider } from "./types";

/** Ordered by preference: the first available provider wins when set to `auto`. */
const IMAGE_PROVIDERS: ImageProvider[] = [
  falImageProvider,
  replicateImageProvider,
  openaiImageProvider,
  localImageProvider,
];

const VIDEO_PROVIDERS: VideoProvider[] = [
  falVideoProvider,
  replicateVideoProvider,
  openaiVideoProvider,
  ffmpegVideoProvider,
];

function select<T extends { id: string; isAvailable(): boolean }>(
  providers: T[],
  requested: string | undefined,
  fallback: T,
): T {
  if (requested && requested !== "auto") {
    const match = providers.find((provider) => provider.id === requested);
    if (!match) throw new Error(`Provider desconhecido: ${requested}`);
    if (!match.isAvailable()) throw new Error(`Provider ${requested} não está configurado`);
    return match;
  }
  return providers.find((provider) => provider.isAvailable()) ?? fallback;
}

export function imageProvider(): ImageProvider {
  return select(IMAGE_PROVIDERS, process.env.IMAGINE_IMAGE_PROVIDER, localImageProvider);
}

export function videoProvider(): VideoProvider {
  return select(VIDEO_PROVIDERS, process.env.IMAGINE_VIDEO_PROVIDER, ffmpegVideoProvider);
}

export function providerStatuses(): ProviderStatus[] {
  const activeImage = safeId(imageProvider);
  const activeVideo = safeId(videoProvider);
  const describe = (provider: ImageProvider | VideoProvider, activeId: string | null): ProviderStatus => ({
    id: provider.id,
    label: provider.label,
    kind: provider.kind,
    available: provider.isAvailable(),
    requires: provider.requires,
    active: provider.id === activeId,
  });

  return [
    ...IMAGE_PROVIDERS.map((provider) => describe(provider, activeImage)),
    ...VIDEO_PROVIDERS.map((provider) => describe(provider, activeVideo)),
  ];
}

function safeId(resolve: () => { id: string }): string | null {
  try {
    return resolve().id;
  } catch {
    return null;
  }
}

export type { ImageProvider, VideoProvider };
