"use client";

import { useState } from "react";
import {
  ASPECT_RATIOS,
  MAX_DURATION,
  MIN_DURATION,
  MOTION_LABELS,
  MOTION_PRESETS,
  type AspectRatio,
  type JobKind,
  type MotionPreset,
} from "@/lib/types";
import { Chip, Field, Spinner, cx } from "./ui";

export interface ComposerState {
  prompt: string;
  kind: JobKind;
  aspect: AspectRatio;
  motion: MotionPreset;
  durationSec: number;
  fps: number;
  negativePrompt: string;
  seed: string;
}

export const INITIAL_COMPOSER: ComposerState = {
  prompt: "",
  kind: "video",
  aspect: "16:9",
  motion: "zoom-in",
  durationSec: 5,
  fps: 24,
  negativePrompt: "",
  seed: "",
};

const IDEAS = [
  "Uma cidade flutuante ao amanhecer, nuvens douradas passando entre as torres",
  "Retrato macro de uma medusa bioluminescente em águas profundas",
  "Deserto de sal sob a aurora boreal, reflexo espelhado no chão",
  "Estação orbital abandonada com plantas tomando os corredores",
  "Floresta de bambu na chuva, névoa azulada e lanternas de papel",
  "Carro clássico correndo por uma estrada costeira ao pôr do sol",
];

const FPS_OPTIONS = [12, 16, 24, 30];

export function Composer({
  value,
  onChange,
  onSubmit,
  submitting,
  error,
}: {
  value: ComposerState;
  onChange: (next: ComposerState) => void;
  onSubmit: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const patch = (partial: Partial<ComposerState>) => onChange({ ...value, ...partial });
  const isVideo = value.kind === "video";

  return (
    <section className="glass rounded-3xl p-4 shadow-2xl shadow-black/40 sm:p-5">
      <div className="mb-3 flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1 w-fit">
        {(["video", "image"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => patch({ kind })}
            className={cx(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              value.kind === kind ? "bg-white text-black" : "text-white/60 hover:text-white",
            )}
          >
            {kind === "video" ? "Vídeo" : "Imagem"}
          </button>
        ))}
      </div>

      <div className="relative">
        <textarea
          value={value.prompt}
          onChange={(event) => patch({ prompt: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              onSubmit();
            }
          }}
          rows={3}
          placeholder="Descreva a cena que você quer ver…"
          className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 p-4 pr-12 text-[15px] leading-relaxed text-white placeholder:text-white/30 outline-none transition focus:border-[var(--color-accent)]/60 focus:ring-2 focus:ring-[var(--color-accent)]/25"
        />
        <button
          type="button"
          title="Sugerir um prompt"
          onClick={() => patch({ prompt: IDEAS[Math.floor(Math.random() * IDEAS.length)] })}
          className="absolute right-3 top-3 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-sm text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          ✦
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
        <Field label="Proporção">
          <div className="flex flex-wrap gap-1.5">
            {ASPECT_RATIOS.map((aspect) => (
              <Chip key={aspect} active={value.aspect === aspect} onClick={() => patch({ aspect })}>
                {aspect}
              </Chip>
            ))}
          </div>
        </Field>

        {isVideo && (
          <>
            <Field label="Movimento de câmera">
              <select
                value={value.motion}
                onChange={(event) => patch({ motion: event.target.value as MotionPreset })}
                className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-[var(--color-accent)]/60"
              >
                {MOTION_PRESETS.map((motion) => (
                  <option key={motion} value={motion} className="bg-[#101018]">
                    {MOTION_LABELS[motion]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={`Duração · ${value.durationSec}s`}>
              <input
                type="range"
                min={MIN_DURATION}
                max={MAX_DURATION}
                value={value.durationSec}
                onChange={(event) => patch({ durationSec: Number(event.target.value) })}
                className="h-2 w-40 cursor-pointer appearance-none rounded-full bg-white/15 accent-[var(--color-accent)]"
              />
            </Field>

            <Field label="FPS">
              <div className="flex gap-1.5">
                {FPS_OPTIONS.map((fps) => (
                  <Chip key={fps} active={value.fps === fps} onClick={() => patch({ fps })}>
                    {fps}
                  </Chip>
                ))}
              </div>
            </Field>
          </>
        )}

        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowAdvanced((open) => !open)}
            className="text-xs font-medium text-white/50 transition hover:text-white"
          >
            {showAdvanced ? "Menos opções" : "Mais opções"}
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting || !value.prompt.trim()}
            className="flex items-center gap-2 rounded-xl bg-linear-to-r from-[var(--color-accent)] to-[#ff5ca8] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[var(--color-accent)]/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {submitting && <Spinner />}
            Gerar
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="mt-4 grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
          <Field label="Prompt negativo">
            <input
              value={value.negativePrompt}
              onChange={(event) => patch({ negativePrompt: event.target.value })}
              placeholder="o que evitar na cena"
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none placeholder:text-white/25 focus:border-[var(--color-accent)]/60"
            />
          </Field>
          <Field label="Seed (vazio = aleatória)">
            <input
              value={value.seed}
              onChange={(event) => patch({ seed: event.target.value.replace(/\D/g, "") })}
              inputMode="numeric"
              placeholder="ex.: 1234"
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none placeholder:text-white/25 focus:border-[var(--color-accent)]/60"
            />
          </Field>
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}
      <p className="mt-3 text-xs text-white/30">Dica: ⌘/Ctrl + Enter envia o prompt.</p>
    </section>
  );
}
