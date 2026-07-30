import path from "node:path";
import fs from "node:fs/promises";

// The ignore hint keeps the bundler from tracing the whole project as a dependency
// of this runtime-only path lookup.
export const DATA_DIR = process.env.IMAGINE_DATA_DIR
  ? path.resolve(process.env.IMAGINE_DATA_DIR)
  : path.join(/* turbopackIgnore: true */ process.cwd(), ".data");

export const MEDIA_DIR = path.join(DATA_DIR, "media");
export const DB_FILE = path.join(DATA_DIR, "db.json");

export async function ensureDirs(): Promise<void> {
  await fs.mkdir(MEDIA_DIR, { recursive: true });
}

/** Resolves a stored file name to an absolute path, refusing anything outside MEDIA_DIR. */
export function resolveMediaFile(name: string): string | null {
  const resolved = path.resolve(MEDIA_DIR, name);
  const root = path.resolve(MEDIA_DIR) + path.sep;
  return resolved.startsWith(root) ? resolved : null;
}
