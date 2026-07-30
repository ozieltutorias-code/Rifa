import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { MotionPreset } from "../types";
import type { VideoGenInput, VideoGenOutput, VideoProvider } from "../providers/types";

const FFMPEG_BIN = process.env.FFMPEG_PATH ?? "ffmpeg";

let ffmpegChecked: boolean | undefined;

export function hasFfmpeg(): boolean {
  if (ffmpegChecked === undefined) {
    const probe = spawnSync(FFMPEG_BIN, ["-version"], { stdio: "ignore" });
    ffmpegChecked = !probe.error && probe.status === 0;
  }
  return ffmpegChecked;
}

interface Move {
  zoom: string;
  x: string;
  y: string;
}

/**
 * Ken Burns style camera moves. `on` is the output frame index and `frames` the
 * total, so every expression is normalised to the clip length.
 */
function cameraMove(motion: MotionPreset, frames: number): Move {
  const t = `(on/${frames})`;
  const centerX = "iw/2-(iw/zoom/2)";
  const centerY = "ih/2-(ih/zoom/2)";

  switch (motion) {
    case "zoom-in":
      return { zoom: `min(1.001+0.22*${t},1.25)`, x: centerX, y: centerY };
    case "zoom-out":
      return { zoom: `max(1.25-0.22*${t},1.001)`, x: centerX, y: centerY };
    case "pan-left":
      return { zoom: "1.16", x: `(iw-iw/zoom)*(1-${t})`, y: centerY };
    case "pan-right":
      return { zoom: "1.16", x: `(iw-iw/zoom)*${t}`, y: centerY };
    case "orbit":
      return {
        zoom: `1.14+0.04*sin(2*PI*${t})`,
        x: `${centerX}+0.035*iw*sin(2*PI*${t})`,
        y: `${centerY}+0.025*ih*cos(2*PI*${t})`,
      };
    case "drift":
      return {
        zoom: "1.14",
        x: `(iw-iw/zoom)*(0.2+0.6*${t})`,
        y: `(ih-ih/zoom)*(0.75-0.5*${t})`,
      };
    case "pulse":
      return { zoom: `1.08+0.06*sin(4*PI*${t})`, x: centerX, y: centerY };
  }
}

const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

export interface AnimateOptions {
  imageFile: string;
  outputFile: string;
  width: number;
  height: number;
  durationSec: number;
  fps: number;
  motion: MotionPreset;
  onProgress?: (ratio: number) => void;
}

export async function animateStill(options: AnimateOptions): Promise<void> {
  const { imageFile, outputFile, durationSec, fps, motion, onProgress } = options;
  const width = even(options.width);
  const height = even(options.height);
  const frames = Math.max(2, Math.round(durationSec * fps));
  const move = cameraMove(motion, frames);
  const fade = Math.min(0.5, durationSec / 6);

  // Supersampling before zoompan removes the stair-stepping it produces at 1x.
  const filter = [
    `scale=${even(width * 2)}:${even(height * 2)}:flags=lanczos`,
    `zoompan=z='${move.zoom}':x='${move.x}':y='${move.y}':d=${frames}:s=${width}x${height}:fps=${fps}`,
    `fade=t=in:st=0:d=${fade.toFixed(2)}`,
    `fade=t=out:st=${Math.max(0, durationSec - fade).toFixed(2)}:d=${fade.toFixed(2)}`,
    "noise=alls=4:allf=t",
    "format=yuv420p",
  ].join(",");

  const args = [
    "-hide_banner",
    "-loglevel", "error",
    "-y",
    "-loop", "1",
    "-i", imageFile,
    "-frames:v", String(frames),
    "-vf", filter,
    "-r", String(fps),
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-crf", "20",
    "-movflags", "+faststart",
    "-progress", "pipe:1",
    "-nostats",
    outputFile,
  ];

  await new Promise<void>((resolve, reject) => {
    const child = spawn(FFMPEG_BIN, args);
    let stderr = "";

    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      for (const line of chunk.split("\n")) {
        const match = /^frame=(\d+)/.exec(line.trim());
        if (match && onProgress) onProgress(Math.min(1, Number(match[1]) / frames));
      }
    });
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => {
      stderr += chunk;
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg saiu com código ${code}: ${stderr.slice(-600)}`));
    });
  });
}

/**
 * Renders motion locally with ffmpeg. Always available, so it is the last
 * resort when no hosted video model is configured.
 */
export const ffmpegVideoProvider: VideoProvider = {
  id: "ffmpeg",
  kind: "video",
  label: "ffmpeg (animação Ken Burns)",
  isAvailable: hasFfmpeg,
  async generate(input: VideoGenInput): Promise<VideoGenOutput> {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "imagine-"));
    const imageFile = path.join(dir, "frame.png");
    const outputFile = path.join(dir, "clip.mp4");
    try {
      await fs.writeFile(imageFile, input.image);
      await animateStill({
        imageFile,
        outputFile,
        width: input.width,
        height: input.height,
        durationSec: input.durationSec,
        fps: input.fps,
        motion: input.motion,
        onProgress: input.onProgress,
      });
      return { data: await fs.readFile(outputFile), providerId: "ffmpeg" };
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
};
