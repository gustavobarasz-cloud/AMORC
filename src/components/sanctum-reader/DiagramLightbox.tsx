"use client";

import React, { useState } from "react";
import { Maximize2, X } from "lucide-react";
import { platedDiagramPath } from "@/art/plates";

export function DiagramLightbox({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption?: string;
}) {
  const [open, setOpen] = useState(false);
  // Prefer the toned, plate-ready print of the diagram; fall back to the original scan.
  const plated = platedDiagramPath(src);
  const [current, setCurrent] = useState(plated);
  const onError = () => {
    if (current !== src) setCurrent(src);
  };

  return (
    <>
      <figure className="my-8">
        <div className="plate-mark relative group">
          <img
            src={current}
            alt={alt}
            onError={onError}
            onClick={() => setOpen(true)}
            className="ink-print mx-auto max-h-[560px] w-auto cursor-zoom-in object-contain"
          />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/90 text-[var(--text-secondary)] opacity-80 shadow-xs transition hover:opacity-100"
            aria-label="Zoom diagram"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
        {caption && (
          <figcaption className="mt-2 text-center font-display text-sm italic text-[var(--text-muted)]">
            {caption}
          </figcaption>
        )}
      </figure>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={current}
            alt={alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-sm bg-[#f3ead7] object-contain p-3 shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
