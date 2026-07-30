import { dataUri, downloadBinary, poll, ProviderError, requestJson } from "./http";
import type {
  ImageGenInput,
  ImageGenOutput,
  ImageProvider,
  VideoGenInput,
  VideoGenOutput,
  VideoProvider,
} from "./types";

const IMAGE_MODEL = process.env.FAL_IMAGE_MODEL ?? "fal-ai/flux/schnell";
const VIDEO_MODEL = process.env.FAL_VIDEO_MODEL ?? "fal-ai/kling-video/v1.6/standard/image-to-video";

const key = () => process.env.FAL_KEY ?? "";
const headers = () => ({
  Authorization: `Key ${key()}`,
  "Content-Type": "application/json",
});

interface QueueSubmission {
  request_id: string;
  status_url: string;
  response_url: string;
}

interface QueueStatus {
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED";
}

/** Submits to fal's queue API and waits for the finished payload. */
async function runQueued<T>(providerId: string, model: string, input: unknown): Promise<T> {
  const submission = await requestJson<QueueSubmission>(providerId, `https://queue.fal.run/${model}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(input),
  });

  await poll({ providerId }, async () => {
    const status = await requestJson<QueueStatus>(providerId, submission.status_url, {
      headers: { Authorization: `Key ${key()}` },
    });
    return status.status === "COMPLETED" ? true : undefined;
  });

  return requestJson<T>(providerId, submission.response_url, {
    headers: { Authorization: `Key ${key()}` },
  });
}

export const falImageProvider: ImageProvider = {
  id: "fal",
  kind: "image",
  label: `fal.ai (${IMAGE_MODEL})`,
  requires: "FAL_KEY",
  isAvailable: () => key().length > 0,
  async generate({ prompt, width, height, seed }: ImageGenInput): Promise<ImageGenOutput> {
    const result = await runQueued<{ images?: { url: string }[] }>("fal", IMAGE_MODEL, {
      prompt,
      seed,
      num_images: 1,
      image_size: { width, height },
      enable_safety_checker: true,
    });
    const url = result.images?.[0]?.url;
    if (!url) throw new ProviderError("fal", "resposta sem imagem");
    return { data: await downloadBinary("fal", url), providerId: "fal" };
  },
};

export const falVideoProvider: VideoProvider = {
  id: "fal",
  kind: "video",
  label: `fal.ai (${VIDEO_MODEL})`,
  requires: "FAL_KEY",
  isAvailable: () => key().length > 0,
  async generate({ prompt, image, durationSec, negativePrompt }: VideoGenInput): Promise<VideoGenOutput> {
    // Image-to-video endpoints usually expose a small set of fixed lengths.
    const duration = durationSec <= 6 ? "5" : "10";
    const result = await runQueued<{ video?: { url: string } }>("fal", VIDEO_MODEL, {
      prompt,
      image_url: dataUri(image),
      duration,
      ...(negativePrompt ? { negative_prompt: negativePrompt } : {}),
    });
    const url = result.video?.url;
    if (!url) throw new ProviderError("fal", "resposta sem vídeo");
    return { data: await downloadBinary("fal", url), providerId: "fal" };
  },
};
