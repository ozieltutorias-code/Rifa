"use client";

import { ASPECT_DIMENSIONS, type Job } from "@/lib/types";
import { Spinner } from "./ui";

export function JobTile({ job, onDismiss }: { job: Job; onDismiss?: (job: Job) => void }) {
  const dimensions = ASPECT_DIMENSIONS[job.request.aspect];
  const failed = job.status === "failed";

  return (
    <div
      style={{ aspectRatio: `${dimensions.width} / ${dimensions.height}` }}
      className="animate-rise relative w-full max-h-[34rem] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
    >
      {!failed && <div className="shimmer absolute inset-0" />}

      <div className="absolute inset-0 flex flex-col justify-end gap-2 p-4">
        <p className="line-clamp-2 text-xs text-white/60">{job.request.prompt}</p>

        {failed ? (
          <div className="space-y-2">
            <p className="line-clamp-3 text-xs text-red-300">{job.error ?? "Falhou"}</p>
            {onDismiss && (
              <button
                type="button"
                onClick={() => onDismiss(job)}
                className="rounded-lg border border-white/15 px-2 py-1 text-[11px] text-white/70 transition hover:bg-white/10"
              >
                Tentar de novo
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs text-white/80">
              <Spinner className="text-[var(--color-accent-soft)]" />
              <span className="truncate">{job.stage}</span>
              <span className="ml-auto tabular-nums text-white/50">{Math.round(job.progress * 100)}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-[var(--color-accent)] to-[#ff5ca8] transition-[width] duration-500"
                style={{ width: `${Math.max(4, job.progress * 100)}%` }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
