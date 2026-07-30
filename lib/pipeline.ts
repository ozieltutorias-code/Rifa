import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { MEDIA_DIR, ensureDirs } from "./paths";
import { imageProvider, videoProvider } from "./providers";
import { getAsset, insertAsset, patchJob } from "./store";
import { ASPECT_DIMENSIONS, type Asset, type Job } from "./types";

const IMAGE_DONE = 0.5;

/** Runs a job end to end: prompt → still frame → (optionally) animated clip. */
export async function processJob(job: Job): Promise<void> {
  const { request } = job;
  await ensureDirs();
  await patchJob(job.id, { status: "running", stage: "Preparando", progress: 0.03 });

  const assetId = job.assetId ?? job.id;
  const seed = request.seed ?? Math.floor(Math.random() * 2_147_483_647);
  const target = ASPECT_DIMENSIONS[request.aspect];

  let imageBytes: Buffer;
  let imageProviderId: string;

  const source = request.sourceAssetId ? await getAsset(request.sourceAssetId) : undefined;
  if (request.sourceAssetId && !source) {
    throw new Error("Imagem de origem não encontrada");
  }

  if (source) {
    await patchJob(job.id, { stage: "Reutilizando o quadro", progress: 0.2 });
    imageBytes = await fs.readFile(path.join(MEDIA_DIR, source.imageFile));
    imageProviderId = source.imageProvider;
  } else {
    const provider = imageProvider();
    await patchJob(job.id, { stage: `Imaginando com ${provider.label}`, progress: 0.12 });
    const generated = await provider.generate({
      prompt: request.prompt,
      negativePrompt: request.negativePrompt,
      width: target.width,
      height: target.height,
      seed,
    });
    imageBytes = generated.data;
    imageProviderId = generated.providerId;
  }

  // Hosted models rarely honour the exact canvas, so the frame is normalised here.
  const normalized = await sharp(imageBytes)
    .resize(target.width, target.height, { fit: "cover", position: "attention" })
    .png()
    .toBuffer();

  const imageFile = `${assetId}.png`;
  await fs.writeFile(path.join(MEDIA_DIR, imageFile), normalized);
  await patchJob(job.id, { progress: IMAGE_DONE, stage: "Quadro pronto" });

  const asset: Asset = {
    id: assetId,
    jobId: job.id,
    createdAt: Date.now(),
    kind: request.kind,
    prompt: request.prompt,
    aspect: request.aspect,
    width: target.width,
    height: target.height,
    imageFile,
    seed,
    imageProvider: imageProviderId,
  };

  if (request.kind === "video") {
    const provider = videoProvider();
    await patchJob(job.id, { stage: `Renderizando movimento com ${provider.label}`, progress: 0.55 });

    let lastReported = 0;
    const clip = await provider.generate({
      prompt: request.prompt,
      negativePrompt: request.negativePrompt,
      image: normalized,
      width: target.width,
      height: target.height,
      durationSec: request.durationSec,
      fps: request.fps,
      motion: request.motion,
      seed,
      onProgress: (ratio) => {
        const progress = IMAGE_DONE + 0.45 * ratio;
        // Throttled so a 30 fps render does not hammer the store.
        if (progress - lastReported < 0.05) return;
        lastReported = progress;
        void patchJob(job.id, { progress });
      },
    });

    const videoFile = `${assetId}.mp4`;
    await fs.writeFile(path.join(MEDIA_DIR, videoFile), clip.data);
    asset.videoFile = videoFile;
    asset.videoProvider = clip.providerId;
    asset.durationSec = request.durationSec;
    asset.fps = request.fps;
    asset.motion = request.motion;
  }

  await insertAsset(asset);
  await patchJob(job.id, { status: "done", stage: "Concluído", progress: 1, assetId: asset.id });
}
