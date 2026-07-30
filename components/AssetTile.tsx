"use client";

import { useRef } from "react";
import { fileUrl } from "@/lib/client";
import type { Asset } from "@/lib/types";
import { Badge } from "./ui";

export function AssetTile({ asset, onOpen }: { asset: Asset; onOpen: (asset: Asset) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const preview = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    void video.play().catch(() => undefined);
  };

  const stopPreview = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  return (
    <button
      type="button"
      onClick={() => onOpen(asset)}
      onMouseEnter={preview}
      onMouseLeave={stopPreview}
      onFocus={preview}
      onBlur={stopPreview}
      style={{ aspectRatio: `${asset.width} / ${asset.height}` }}
      className="group animate-rise relative w-full max-h-[34rem] overflow-hidden rounded-2xl border border-white/10 bg-black/40 text-left transition hover:border-white/25 hover:shadow-2xl hover:shadow-black/60"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={fileUrl(asset.imageFile)}
        alt={asset.prompt}
        loading="lazy"
        className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-[1.03]"
      />
      {asset.videoFile && (
        <video
          ref={videoRef}
          src={fileUrl(asset.videoFile)}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}

      <div className="absolute left-2 top-2 flex gap-1">
        <Badge tone={asset.videoFile ? "accent" : "neutral"}>{asset.videoFile ? "Vídeo" : "Imagem"}</Badge>
        <Badge>{asset.aspect}</Badge>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/40 to-transparent p-3 pt-8 opacity-0 transition-opacity group-hover:opacity-100">
        <p className="line-clamp-2 text-xs leading-snug text-white/85">{asset.prompt}</p>
        <p className="mt-1 text-[10px] uppercase tracking-wide text-white/40">
          {asset.videoProvider ?? asset.imageProvider}
          {asset.durationSec ? ` · ${asset.durationSec}s` : ""}
        </p>
      </div>
    </button>
  );
}
