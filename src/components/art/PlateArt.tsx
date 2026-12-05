import React from "react";
import type { Plate } from "@/art/plates";
import { cn } from "@/lib/utils";

/**
 * Art primitives for the Rubedo look.
 * Engravings are printed onto the vellum with multiply; paintings sit opaque.
 * Living parts (the gold ray, a candle flame) are drawn over the plate at its focal point.
 */

export function GoldRay({ x, y, glint = true }: { x: number; y: number; glint?: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="sanctum-ray pointer-events-none absolute top-0 w-[3px] -translate-x-1/2"
        style={{ left: `${x * 100}%`, height: `${y * 100}%` }}
      />
      {glint && (
        <span
          aria-hidden="true"
          className="sanctum-glint pointer-events-none absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
        />
      )}
    </>
  );
}

export function LiveFlame({ x, y }: { x: number; y: number }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute w-[5%] min-w-[14px] -translate-x-1/2 -translate-y-[88%]"
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
    >
      <span className="sanctum-flame-glow absolute left-1/2 top-[55%] h-[260%] w-[260%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
      <svg viewBox="0 0 20 34" className="sanctum-flame relative block w-full">
        <defs>
          <linearGradient id="sanctum-flame-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F2CF6A" />
            <stop offset="1" stopColor="#C2401E" />
          </linearGradient>
        </defs>
        <path d="M10 1 C16 9 18 18 10 33 C2 18 4 9 10 1 Z" fill="url(#sanctum-flame-grad)" />
        <path d="M10 14 C12.5 18 12.5 23 10 28 C7.5 23 7.5 18 10 14 Z" fill="#FFF6DC" opacity="0.85" />
      </svg>
    </span>
  );
}

export interface PlateImageProps {
  plate: Plate;
  /** Show the gold ray from top centre to the plate's focal point. */
  ray?: boolean;
  /** Draw a live candle flame at the focal point. */
  flame?: boolean;
  /** "mark" = printed plate with a plate-mark frame; "bare" = image only. */
  frame?: "mark" | "bare";
  caption?: React.ReactNode;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  children?: React.ReactNode;
}

export function PlateImage({
  plate,
  ray = false,
  flame = false,
  frame = "mark",
  caption,
  className,
  imgClassName,
  eager = false,
  children,
}: PlateImageProps) {
  if (!plate.file) return null;
  const alt = `${plate.title}${plate.year ? ` (${plate.year})` : ""}`;
  return (
    <figure className={cn("m-0", className)}>
      <div className={cn("relative", frame === "mark" && "plate-mark")}>
        <div className="relative">
          <img
            src={plate.file}
            alt={alt}
            width={plate.width}
            height={plate.height}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className={cn("block h-auto w-full", plate.print === "multiply" && "ink-print", imgClassName)}
          />
          {ray && plate.focal && <GoldRay x={plate.focal.x} y={plate.focal.y} />}
          {flame && plate.focal && <LiveFlame x={plate.focal.x} y={plate.focal.y} />}
          {children}
        </div>
      </div>
      {caption && (
        <figcaption className="mt-2 text-center font-display text-sm italic text-[var(--text-muted)]">{caption}</figcaption>
      )}
    </figure>
  );
}

/**
 * A hero set inside the Illuminator's painted greenery border.
 * The border's inner gold frame sits at these insets of the border image.
 */
export function IlluminatedBorder({
  border,
  children,
  className,
}: {
  border: Plate;
  children: React.ReactNode;
  className?: string;
}) {
  if (!border.file) return <>{children}</>;
  return (
    <div className={cn("relative mx-auto w-full", className)} style={{ aspectRatio: `${border.width} / ${border.height}` }}>
      <img src={border.file} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div className="absolute flex items-center justify-center overflow-hidden" style={{ left: "22%", top: "14.2%", right: "18.8%", bottom: "26.2%" }}>
        {children}
      </div>
    </div>
  );
}

export function Headpiece({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <img
      src="/art/fama-headpiece-1615.jpg"
      alt=""
      aria-hidden="true"
      width={900}
      height={189}
      className={cn("ink-print mx-auto block h-auto w-full max-w-[320px]", flip && "-scale-y-100 opacity-80", className)}
    />
  );
}

/** A gold-leaf drop cap with a Fraktur letter, or the 1615 woodcut D when the paragraph opens with D. */
export function IlluminatedInitial({ letter }: { letter: string }) {
  const upper = letter.toUpperCase();
  if (upper === "D") {
    return (
      <img
        src="/art/fama-initial-d-1615.jpg"
        alt="D"
        width={320}
        height={363}
        className="ink-print float-left mr-3 mt-1 h-[4.6rem] w-auto"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="gold-leaf float-left mr-3 mt-1 flex h-[4.2rem] w-[3.9rem] items-center justify-center font-fraktur text-[3.1rem] leading-none text-[#8E2412]"
    >
      {upper}
    </span>
  );
}

export function DiamondRule({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("flex items-center gap-3", className)}>
      <span className="h-px flex-1 bg-[var(--border-strong)]" />
      <svg width="10" height="10" viewBox="0 0 10 10">
        <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="var(--accent-gold)" />
      </svg>
      <span className="h-px flex-1 bg-[var(--border-strong)]" />
    </div>
  );
}
