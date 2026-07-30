import fs from "node:fs/promises";
import path from "node:path";
import { DB_FILE, ensureDirs, MEDIA_DIR } from "./paths";
import type { Asset, Job } from "./types";

interface Database {
  jobs: Job[];
  assets: Asset[];
}

const EMPTY: Database = { jobs: [], assets: [] };

interface StoreState {
  db: Database | null;
  /** Serializes read-modify-write cycles so concurrent requests cannot clobber each other. */
  tail: Promise<unknown>;
}

const globalStore = globalThis as typeof globalThis & { __imagineStore?: StoreState };
const state: StoreState = (globalStore.__imagineStore ??= { db: null, tail: Promise.resolve() });

async function load(): Promise<Database> {
  if (state.db) return state.db;
  await ensureDirs();
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<Database>;
    state.db = { jobs: parsed.jobs ?? [], assets: parsed.assets ?? [] };
  } catch {
    state.db = structuredClone(EMPTY);
  }
  return state.db;
}

async function persist(db: Database): Promise<void> {
  await ensureDirs();
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_FILE);
}

/** Runs `fn` with exclusive access to the database and persists the result. */
function transaction<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  const run = state.tail.then(async () => {
    const db = await load();
    const result = await fn(db);
    await persist(db);
    return result;
  });
  state.tail = run.catch(() => undefined);
  return run;
}

export async function listJobs(limit = 100): Promise<Job[]> {
  const db = await load();
  return [...db.jobs].sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}

export async function getJob(id: string): Promise<Job | undefined> {
  const db = await load();
  return db.jobs.find((job) => job.id === id);
}

export async function listAssets(limit = 200): Promise<Asset[]> {
  const db = await load();
  return [...db.assets].sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}

export async function getAsset(id: string): Promise<Asset | undefined> {
  const db = await load();
  return db.assets.find((asset) => asset.id === id);
}

export async function insertJob(job: Job): Promise<Job> {
  return transaction((db) => {
    db.jobs.push(job);
    return job;
  });
}

export async function patchJob(id: string, patch: Partial<Job>): Promise<Job | undefined> {
  return transaction((db) => {
    const job = db.jobs.find((candidate) => candidate.id === id);
    if (!job) return undefined;
    Object.assign(job, patch, { updatedAt: Date.now() });
    return job;
  });
}

export async function insertAsset(asset: Asset): Promise<Asset> {
  return transaction((db) => {
    db.assets.push(asset);
    return asset;
  });
}

export async function deleteAsset(id: string): Promise<boolean> {
  const asset = await transaction((db) => {
    const index = db.assets.findIndex((candidate) => candidate.id === id);
    if (index === -1) return undefined;
    const [removed] = db.assets.splice(index, 1);
    db.jobs = db.jobs.filter((job) => job.assetId !== id);
    return removed;
  });
  if (!asset) return false;
  for (const file of [asset.imageFile, asset.videoFile]) {
    if (!file) continue;
    await fs.rm(path.join(MEDIA_DIR, file), { force: true });
  }
  return true;
}

/** Jobs left mid-flight by a previous process can never finish, so they are surfaced as failures. */
export async function reconcileOrphanJobs(): Promise<void> {
  await transaction((db) => {
    for (const job of db.jobs) {
      if (job.status === "queued" || job.status === "running") {
        job.status = "failed";
        job.error = "Interrompido por um reinício do servidor";
        job.updatedAt = Date.now();
      }
    }
  });
}
