import type { Asset, GenerationRequest, Job, ProviderStatus } from "./types";

export interface StudioState {
  jobs: Job[];
  assets: Asset[];
  providers: ProviderStatus[];
}

export const EMPTY_STATE: StudioState = { jobs: [], assets: [], providers: [] };

export async function fetchState(signal?: AbortSignal): Promise<StudioState> {
  const response = await fetch("/api/state", { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Falha ao carregar o estado do estúdio");
  return response.json();
}

export async function submitGeneration(request: GenerationRequest): Promise<Job> {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error ?? "Falha ao criar a geração");
  return payload.job as Job;
}

export async function removeAsset(id: string): Promise<void> {
  const response = await fetch(`/api/assets/${id}`, { method: "DELETE" });
  if (!response.ok) throw new Error("Falha ao excluir");
}

export function fileUrl(name: string, download = false): string {
  return `/api/files/${encodeURIComponent(name)}${download ? "?download=1" : ""}`;
}

export function isActive(job: Job): boolean {
  return job.status === "queued" || job.status === "running";
}
