"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  EMPTY_STATE,
  fetchState,
  isActive,
  removeAsset,
  submitGeneration,
  type StudioState,
} from "@/lib/client";
import type { Asset, GenerationRequest, Job } from "@/lib/types";
import { AssetTile } from "./AssetTile";
import { Composer, INITIAL_COMPOSER, type ComposerState } from "./Composer";
import { JobTile } from "./JobTile";
import { Lightbox } from "./Lightbox";

const ACTIVE_POLL_MS = 1200;
const IDLE_POLL_MS = 8000;

function toRequest(form: ComposerState, overrides: Partial<GenerationRequest> = {}): GenerationRequest {
  return {
    prompt: form.prompt.trim(),
    negativePrompt: form.negativePrompt.trim() || undefined,
    kind: form.kind,
    aspect: form.aspect,
    motion: form.motion,
    durationSec: form.durationSec,
    fps: form.fps,
    seed: form.seed ? Number(form.seed) : undefined,
    ...overrides,
  };
}

export function Studio() {
  const [state, setState] = useState<StudioState>(EMPTY_STATE);
  const [form, setForm] = useState<ComposerState>(INITIAL_COMPOSER);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [loaded, setLoaded] = useState(false);
  const pollDelay = useRef(ACTIVE_POLL_MS);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      const next = await fetchState(signal);
      setState(next);
      setLoaded(true);
      pollDelay.current = next.jobs.some(isActive) ? ACTIVE_POLL_MS : IDLE_POLL_MS;
    } catch {
      // Transient failures just fall through to the next tick.
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    const tick = async () => {
      await refresh(controller.signal);
      if (!cancelled) timer = setTimeout(tick, pollDelay.current);
    };
    void tick();

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [refresh]);

  const generate = useCallback(
    async (request: GenerationRequest) => {
      setSubmitting(true);
      setError(null);
      try {
        await submitGeneration(request);
        pollDelay.current = ACTIVE_POLL_MS;
        await refresh();
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : "Falha ao gerar");
      } finally {
        setSubmitting(false);
      }
    },
    [refresh],
  );

  const activeJobs = useMemo(() => state.jobs.filter(isActive), [state.jobs]);
  const failedJobs = useMemo(
    () => state.jobs.filter((job) => job.status === "failed").slice(0, 4),
    [state.jobs],
  );
  const active = useMemo(() => {
    const byKind = new Map(state.providers.filter((provider) => provider.active).map((p) => [p.kind, p]));
    return { image: byKind.get("image"), video: byKind.get("video") };
  }, [state.providers]);

  const handleAnimate = (asset: Asset) => {
    setSelected(null);
    void generate(
      toRequest(
        { ...form, prompt: asset.prompt, aspect: asset.aspect, kind: "video" },
        { sourceAssetId: asset.id },
      ),
    );
  };

  const handleRemix = (asset: Asset) => {
    setSelected(null);
    setForm((current) => ({ ...current, prompt: asset.prompt, aspect: asset.aspect }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (asset: Asset) => {
    setSelected(null);
    await removeAsset(asset.id).catch(() => undefined);
    await refresh();
  };

  const retry = (job: Job) => {
    setForm((current) => ({ ...current, prompt: job.request.prompt, kind: job.request.kind }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Imagine <span className="text-white/40">Studio</span>
          </h1>
          <p className="mt-1 text-sm text-white/45">
            Prompt → quadro → movimento. Providers plugáveis, render local por padrão.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px]">
          <ProviderPill kind="Imagem" label={active.image?.label} />
          <ProviderPill kind="Vídeo" label={active.video?.label} />
        </div>
      </header>

      <Composer
        value={form}
        onChange={setForm}
        onSubmit={() => void generate(toRequest(form))}
        submitting={submitting}
        error={error}
      />

      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Galeria</h2>
          <span className="text-xs text-white/30">
            {state.assets.length} {state.assets.length === 1 ? "criação" : "criações"}
            {activeJobs.length > 0 && ` · ${activeJobs.length} em andamento`}
          </span>
        </div>

        {loaded && state.assets.length === 0 && activeJobs.length === 0 && failedJobs.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {activeJobs.map((job) => (
              <Cell key={job.id}>
                <JobTile job={job} />
              </Cell>
            ))}
            {failedJobs.map((job) => (
              <Cell key={job.id}>
                <JobTile job={job} onDismiss={retry} />
              </Cell>
            ))}
            {state.assets.map((asset) => (
              <Cell key={asset.id}>
                <AssetTile asset={asset} onOpen={setSelected} />
              </Cell>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <Lightbox
          asset={selected}
          onClose={() => setSelected(null)}
          onAnimate={handleAnimate}
          onRemix={handleRemix}
          onDelete={(asset) => void handleDelete(asset)}
        />
      )}
    </div>
  );
}

/** Masonry cell: keeps portrait and landscape tiles packed without row gaps. */
function Cell({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 break-inside-avoid">{children}</div>;
}

function ProviderPill({ kind, label }: { kind: string; label?: string }) {
  return (
    <span className="glass flex items-center gap-2 rounded-full px-3 py-1.5">
      <span className="size-1.5 rounded-full bg-emerald-400" />
      <span className="text-white/40">{kind}</span>
      <span className="text-white/80">{label ?? "—"}</span>
    </span>
  );
}

function EmptyState() {
  return (
    <div className="glass flex flex-col items-center gap-2 rounded-3xl px-6 py-16 text-center">
      <p className="text-lg font-medium">Nada por aqui ainda</p>
      <p className="max-w-md text-sm text-white/45">
        Escreva um prompt acima e gere seu primeiro clipe. Sem chaves de API configuradas, o estúdio
        pinta um quadro procedural e anima com ffmpeg — o fluxo completo funciona offline.
      </p>
    </div>
  );
}
