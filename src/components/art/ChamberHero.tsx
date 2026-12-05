import React from "react";
import { getChamberArt, HANDS } from "@/art/plates";
import { IlluminatedBorder, PlateImage } from "@/components/art/PlateArt";

/** The hero picture of a chamber, chosen from the art registry, with the monograph's own emblem as a seal. */
export function ChamberHero({
  degreeSlug,
  emblemPath,
  emblemAlt,
}: {
  degreeSlug: string;
  emblemPath: string | null;
  emblemAlt: string;
}) {
  const art = getChamberArt(degreeSlug);

  if (!art) {
    return emblemPath ? (
      <img src={emblemPath} alt={emblemAlt} className="mx-auto max-h-64 rounded-xl border border-[var(--border-strong)] bg-white shadow-md" />
    ) : null;
  }

  const plate = art.plate;
  const credit = plate.source === "gemini" ? `${plate.work} · painted in Gemini` : `${plate.work.split(",")[0]}${plate.year ? `, ${plate.year}` : ""}`;

  const picture =
    art.borderPlate && art.lead === "illuminator" ? (
      <IlluminatedBorder border={art.borderPlate}>
        <img
          src={plate.file}
          alt={`${plate.title}${plate.year ? ` (${plate.year})` : ""}`}
          width={plate.width}
          height={plate.height}
          className="ink-print h-full w-auto max-w-full object-contain"
        />
      </IlluminatedBorder>
    ) : (
      <PlateImage plate={plate} ray={!!plate.focal} flame={degreeSlug === "atrium-1"} eager />
    );

  return (
    <figure className="relative m-0">
      {picture}
      {emblemPath && (
        <img
          src={emblemPath}
          alt={emblemAlt}
          className="absolute -bottom-4 -right-2 h-24 w-auto rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1 shadow-lg sm:h-28"
        />
      )}
      <figcaption className="mt-3 pr-24 font-display text-sm italic leading-snug text-[var(--text-muted)]">
        {plate.title} · {credit}
        <span className="mt-0.5 block not-italic font-fell-sc text-xs tracking-wide text-[var(--accent-gold)]">
          Lead hand: {HANDS[art.lead].name} · Second: {HANDS[art.second].name}
        </span>
      </figcaption>
    </figure>
  );
}
