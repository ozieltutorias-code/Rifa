/**
 * Renders every camera preset once and reports duration/frames, catching broken
 * zoompan expressions:
 *
 *   node --experimental-strip-types scripts/check-motion.ts
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { localImageProvider } from "../lib/providers/local.ts";
import { animateStill } from "../lib/render/ffmpeg.ts";
import { MOTION_PRESETS } from "../lib/types.ts";

const WIDTH = 640;
const HEIGHT = 360;
const FPS = 24;
const DURATION = 2;

const dir = await fs.mkdtemp(path.join(os.tmpdir(), "motion-check-"));
const imageFile = path.join(dir, "frame.png");
const { data } = await localImageProvider.generate({
  prompt: "verificação de movimento",
  width: WIDTH,
  height: HEIGHT,
  seed: 7,
});
await fs.writeFile(imageFile, data);

let failures = 0;
for (const motion of MOTION_PRESETS) {
  const outputFile = path.join(dir, `${motion}.mp4`);
  try {
    await animateStill({
      imageFile,
      outputFile,
      width: WIDTH,
      height: HEIGHT,
      durationSec: DURATION,
      fps: FPS,
      motion,
    });
    const probe = execFileSync(
      "ffprobe",
      [
        "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=nb_frames,width,height",
        "-show_entries", "format=duration",
        "-of", "csv=p=0",
        outputFile,
      ],
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .join(" ");
    console.log(`ok   ${motion.padEnd(10)} ${probe}`);
  } catch (error) {
    failures += 1;
    console.error(`FALHA ${motion}: ${error instanceof Error ? error.message : error}`);
  }
}

await fs.rm(dir, { recursive: true, force: true });
if (failures > 0) process.exit(1);
console.log(`\n${MOTION_PRESETS.length} presets renderizados sem erro`);
