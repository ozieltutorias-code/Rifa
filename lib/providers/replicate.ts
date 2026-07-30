import { dataUri, downloadBinary, poll, ProviderError, requestJson } from "./http";
import type {
  ImageGenInput,
  ImageGenOutput,
  ImageProvider,
  VideoGenInput,
  VideoGenOutput,
  VideoProvider,
} from "./types";

const IMAGE_MODEL = process.env.REPLICATE_IMAGE_MODEL ?? "black-forest-labs/flux-schnell";
const VIDEO_MODEL = process.env.REPLICATE_VIDEO_MODEL ?? "wan-video/wan-2.2-i2v-fast";

const token = () => process.env.REPLICATE_API_TOKEN ?? "";
const headers = () => ({
  Authorization: `Bearer ${token()}`,
  "Content-Type": "application/json",
});

interface Prediction {
  id: string;
  status: "starting" | "processing" | "succeeded" | "failed" | "canceled";
  output?: string | string[];
  error?: string;
  urls: { get: string };
}

function firstUrl(output: Prediction["output"]): string | undefined {
  if (typeof output === "string") return output;
  return Array.isArray(output) ? output.find((entry) => typeof entry === "string") : undefined;
}

async function runPrediction(model: string, input: unknown): Promise<Prediction> {
  const created = await requestJson<Prediction>(
    "replicate",
    `https://api.replicate.com/v1/models/${model}/predictions`,
    { method: "POST", headers: headers(), body: JSON.stringify({ input }) },
  );

  return poll({ providerId: "replicate" }, async () => {
    const current = await requestJson<Prediction>("replicate", created.urls.get, {
      headers: { Authorization: `Bearer ${token()}` },
    });
    if (current.status === "succeeded") return current;
    if (current.status === "failed" || current.status === "canceled") {
      throw new ProviderError("replicate", current.error ?? `predição ${current.status}`);
    }
    return undefined;
  });
}

/** Replicate's flux endpoints take a ratio label rather than raw pixel sizes. */
function aspectLabel(width: number, height: number): string {
  const ratio = width / height;
  const candidates: [string, number][] = [
    ["16:9", 16 / 9],
    ["9:16", 9 / 16],
    ["1:1", 1],
    ["4:3", 4 / 3],
    ["3:4", 3 / 4],
  ];
  return candidates.reduce((best, current) =>
    Math.abs(current[1] - ratio) < Math.abs(best[1] - ratio) ? current : best,
  )[0];
}

export const replicateImageProvider: ImageProvider = {
  id: "replicate",
  kind: "image",
  label: `Replicate (${IMAGE_MODEL})`,
  requires: "REPLICATE_API_TOKEN",
  isAvailable: () => token().length > 0,
  async generate({ prompt, width, height, seed }: ImageGenInput): Promise<ImageGenOutput> {
    const prediction = await runPrediction(IMAGE_MODEL, {
      prompt,
      seed,
      num_outputs: 1,
      output_format: "png",
      aspect_ratio: aspectLabel(width, height),
    });
    const url = firstUrl(prediction.output);
    if (!url) throw new ProviderError("replicate", "predição sem imagem");
    return { data: await downloadBinary("replicate", url), providerId: "replicate" };
  },
};

export const replicateVideoProvider: VideoProvider = {
  id: "replicate",
  kind: "video",
  label: `Replicate (${VIDEO_MODEL})`,
  requires: "REPLICATE_API_TOKEN",
  isAvailable: () => token().length > 0,
  async generate({ prompt, image, seed }: VideoGenInput): Promise<VideoGenOutput> {
    const prediction = await runPrediction(VIDEO_MODEL, {
      prompt,
      seed,
      image: dataUri(image),
    });
    const url = firstUrl(prediction.output);
    if (!url) throw new ProviderError("replicate", "predição sem vídeo");
    return { data: await downloadBinary("replicate", url), providerId: "replicate" };
  },
};
