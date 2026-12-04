"use client";

import React, { useState } from "react";
import { Maximize2, X } from "lucide-react";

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

  return (
    <>
      <figure className="my-6 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white p-3 shadow-xs">
        <div className="relative group">
          <img
            src={src}
            alt={alt}
            onClick={() => setOpen(true)}
            className="mx-auto max-h-[540px] w-auto cursor-zoom-in rounded-lg object-contain"
          />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="absolute right-2 top-2 rounded-lg border border-black/10 bg-white/90 p-1.5 text-neutral-700 opacity-80 shadow-xs transition hover:opacity-100"
            aria-label="Zoom diagram"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
        {caption && (
          <figcaption className="mt-2 text-center text-xs text-neutral-600">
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
            src={src}
            alt={alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-xl bg-white object-contain p-2 shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
