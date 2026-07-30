import { processJob } from "./pipeline";
import { patchJob, reconcileOrphanJobs } from "./store";
import type { Job } from "./types";

const CONCURRENCY = Math.max(1, Number(process.env.IMAGINE_CONCURRENCY ?? 2));

interface QueueState {
  pending: Job[];
  running: number;
  bootstrapped: boolean;
}

const globalQueue = globalThis as typeof globalThis & { __imagineQueue?: QueueState };
const state: QueueState = (globalQueue.__imagineQueue ??= {
  pending: [],
  running: 0,
  bootstrapped: false,
});

/** Clears jobs stranded by a previous process. Safe to call on every request. */
export async function bootstrap(): Promise<void> {
  if (state.bootstrapped) return;
  state.bootstrapped = true;
  await reconcileOrphanJobs();
}

export function enqueue(job: Job): void {
  state.pending.push(job);
  drain();
}

function drain(): void {
  while (state.running < CONCURRENCY && state.pending.length > 0) {
    const job = state.pending.shift();
    if (!job) return;
    state.running += 1;
    void run(job).finally(() => {
      state.running -= 1;
      drain();
    });
  }
}

async function run(job: Job): Promise<void> {
  try {
    await processJob(job);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await patchJob(job.id, { status: "failed", stage: "Falhou", error: message });
  }
}
