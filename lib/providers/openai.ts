import sharp from "sharp";
import { downloadBinary, poll, ProviderError, requestJson } from "./http";
import type {
  ImageGenInput,
  ImageGenOutput,
  ImageProvider,
  VideoGenInput,
  VideoGenOutput,
  VideoProvider,
} from "./types";

const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1";
const VIDEO_MODEL = process.env.OPENAI_VIDEO_MODEL ?? "sora-2";
const BASE_URL = process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1";

const key = () => process.env.OPENAI_API_KEY ?? "";
const authHeader = () => ({ Authorization: `Bearer ${key()}` });

/** gpt-image-1 only accepts a fixed set of canvas sizes. */
function imageSize(width: number, height: number): string {
  const ratio = width / height;
  if (ratio > 1.15) return "1536x1024";
  if (ratio < 0.87) return "1024x1536";
  return "1024x1024";
}

/** Sora renders landscape or portrait HD; the reference frame must match exactly. */
function videoSize(width: number, height: number): { size: string; width: number; height: number } {
  return width >= height
    ? { size: "1280x720", width: 1280, height: 720 }
    : { size: "720x1280", width: 720, height: 1280 };
}

export const openaiImageProvider: ImageProvider = {
  id: "openai",
  kind: "image",
  label: `OpenAI (${IMAGE_MODEL})`,
  requires: "OPENAI_API_KEY",
  isAvailable: () => key().length > 0,
  async generate({ prompt, width, height }: ImageGenInput): Promise<ImageGenOutput> {
    const result = await requestJson<{ data?: { b64_json?: string; url?: string }[] }>(
      "openai",
      `${BASE_URL}/images/generations`,
      {
        method: "POST",
        headers: { ...authHeader(), "Content-Type": "application/json" },
        body: JSON.stringify({
          model: IMAGE_MODEL,
          prompt,
          n: 1,
          size: imageSize(width, height),
        }),
      },
    );

    const entry = result.data?.[0];
    if (entry?.b64_json) {
      return { data: Buffer.from(entry.b64_json, "base64"), providerId: "openai" };
    }
    if (entry?.url) {
      return { data: await downloadBinary("openai", entry.url), providerId: "openai" };
    }
    throw new ProviderError("openai", "resposta sem imagem");
  },
};

interface VideoJob {
  id: string;
  status: "queued" | "in_progress" | "completed" | "failed";
  error?: { message?: string } | null;
}

export const openaiVideoProvider: VideoProvider = {
  id: "openai",
  kind: "video",
  label: `OpenAI (${VIDEO_MODEL})`,
  requires: "OPENAI_API_KEY",
  isAvailable: () => key().length > 0,
  async generate({ prompt, image, width, height, durationSec }: VideoGenInput): Promise<VideoGenOutput> {
    const target = videoSize(width, height);
    const reference = await sharp(image)
      .resize(target.width, target.height, { fit: "cover" })
      .png()
      .toBuffer();

    const seconds = durationSec <= 6 ? "4" : durationSec <= 10 ? "8" : "12";
    const form = new FormData();
    form.append("model", VIDEO_MODEL);
    form.append("prompt", prompt);
    form.append("seconds", seconds);
    form.append("size", target.size);
    form.append(
      "input_reference",
      new Blob([new Uint8Array(reference)], { type: "image/png" }),
      "reference.png",
    );

    const created = await requestJson<VideoJob>("openai", `${BASE_URL}/videos`, {
      method: "POST",
      headers: authHeader(),
      body: form,
    });

    await poll({ providerId: "openai" }, async () => {
      const current = await requestJson<VideoJob>("openai", `${BASE_URL}/videos/${created.id}`, {
        headers: authHeader(),
      });
      if (current.status === "completed") return true;
      if (current.status === "failed") {
        throw new ProviderError("openai", current.error?.message ?? "geração de vídeo falhou");
      }
      return undefined;
    });

    const data = await downloadBinary("openai", `${BASE_URL}/videos/${created.id}/content`, {
      headers: authHeader(),
    });
    return { data, providerId: "openai" };
  },
};
