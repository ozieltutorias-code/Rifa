"use client";

import { useEffect } from "react";
import { fileUrl } from "@/lib/client";
import { MOTION_LABELS, type Asset } from "@/lib/types";

interface LightboxProps {
  asset: Asset;
  onClose: () => void;
  onAnimate: (asset: Asset) => void;
  onRemix: (asset: Asset) => void;
  onDelete: (asset: Asset) => void;
}

export function Lightbox({ asset, onClose, onAnimate, onRemix, onDelete }: LightboxProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const downloadFile = asset.videoFile ?? asset.imageFile;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="glass scrollbar-slim relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-3xl p-4 sm:p-6"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-2 flex justify-end lg:mb-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-sm text-white/60 transition hover:bg-white/15 hover:text-white lg:absolute lg:right-6 lg:top-6 lg:z-10"
          >
            ✕
          </button>
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="overflow-hidden rounded-2xl bg-black">
            {asset.videoFile ? (
              <video
                src={fileUrl(asset.videoFile)}
                poster={fileUrl(asset.imageFile)}
                controls
                autoPlay
                loop
                playsInline
                className="max-h-[70dvh] w-full object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={fileUrl(asset.imageFile)}
                alt={asset.prompt}
                className="max-h-[70dvh] w-full object-contain"
              />
            )}
          </div>

          <div className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-white/85 lg:pr-9">{asset.prompt}</p>

            <dl className="grid grid-cols-2 gap-y-2 text-xs text-white/50">
              <dt>Resolução</dt>
              <dd className="text-right text-white/80">
                {asset.width}×{asset.height}
              </dd>
              <dt>Seed</dt>
              <dd className="text-right tabular-nums text-white/80">{asset.seed}</dd>
              <dt>Imagem</dt>
              <dd className="truncate text-right text-white/80">{asset.imageProvider}</dd>
              {asset.videoProvider && (
                <>
                  <dt>Vídeo</dt>
                  <dd className="truncate text-right text-white/80">{asset.videoProvider}</dd>
                  <dt>Movimento</dt>
                  <dd className="text-right text-white/80">
                    {asset.motion ? MOTION_LABELS[asset.motion] : "—"}
                  </dd>
                  <dt>Duração</dt>
                  <dd className="text-right text-white/80">
                    {asset.durationSec}s · {asset.fps}fps
                  </dd>
                </>
              )}
            </dl>

            <div className="mt-auto flex flex-col gap-2">
              {!asset.videoFile && (
                <button
                  type="button"
                  onClick={() => onAnimate(asset)}
                  className="rounded-xl bg-linear-to-r from-[var(--color-accent)] to-[#ff5ca8] px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                >
                  Animar esta imagem
                </button>
              )}
              <button
                type="button"
                onClick={() => onRemix(asset)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium transition hover:bg-white/10"
              >
                Remixar prompt
              </button>
              <a
                href={fileUrl(downloadFile, true)}
                download
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-center text-sm font-medium transition hover:bg-white/10"
              >
                Baixar {asset.videoFile ? "MP4" : "PNG"}
              </a>
              <button
                type="button"
                onClick={() => onDelete(asset)}
                className="rounded-xl border border-red-500/25 px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
