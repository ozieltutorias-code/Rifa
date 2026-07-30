import fs from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { resolveMediaFile } from "@/lib/paths";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function contentType(name: string): string {
  const dot = name.lastIndexOf(".");
  return CONTENT_TYPES[name.slice(dot).toLowerCase()] ?? "application/octet-stream";
}

function toWebStream(path: string, start?: number, end?: number): ReadableStream {
  const nodeStream = fs.createReadStream(path, start === undefined ? undefined : { start, end });
  return Readable.toWeb(nodeStream) as unknown as ReadableStream;
}

/** Streams generated media, honouring Range requests so videos can be scrubbed. */
export async function GET(request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  const file = resolveMediaFile(name);
  if (!file) return new Response("Caminho inválido", { status: 400 });

  let size: number;
  try {
    size = (await stat(file)).size;
  } catch {
    return new Response("Arquivo não encontrado", { status: 404 });
  }

  const headers = new Headers({
    "Content-Type": contentType(name),
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
  });
  if (new URL(request.url).searchParams.has("download")) {
    headers.set("Content-Disposition", `attachment; filename="${name}"`);
  }

  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (Number.isNaN(start) || start >= size || end < start) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(toWebStream(file, start, end), { status: 206, headers });
  }

  headers.set("Content-Length", String(size));
  return new Response(toWebStream(file), { headers });
}
