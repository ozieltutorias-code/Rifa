/** Shared helpers for the hosted model providers. */

export class ProviderError extends Error {
  constructor(providerId: string, message: string) {
    super(`[${providerId}] ${message}`);
    this.name = "ProviderError";
  }
}

export async function requestJson<T>(
  providerId: string,
  url: string,
  init: RequestInit,
): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.text();
  if (!response.ok) {
    throw new ProviderError(providerId, `${response.status} em ${url}: ${body.slice(0, 400)}`);
  }
  try {
    return JSON.parse(body) as T;
  } catch {
    throw new ProviderError(providerId, `resposta não é JSON: ${body.slice(0, 200)}`);
  }
}

export async function downloadBinary(providerId: string, url: string, init?: RequestInit): Promise<Buffer> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new ProviderError(providerId, `download falhou (${response.status}) em ${url}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

export function dataUri(buffer: Buffer, contentType = "image/png"): string {
  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface PollOptions {
  providerId: string;
  timeoutMs?: number;
  intervalMs?: number;
}

/**
 * Calls `step` until it returns a value. Hosted video models take minutes, so the
 * default budget is generous.
 */
export async function poll<T>(
  { providerId, timeoutMs = 15 * 60_000, intervalMs = 2_500 }: PollOptions,
  step: () => Promise<T | undefined>,
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const result = await step();
    if (result !== undefined) return result;
    await sleep(intervalMs);
  }
  throw new ProviderError(providerId, `tempo esgotado após ${Math.round(timeoutMs / 1000)}s`);
}
