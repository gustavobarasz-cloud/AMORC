import Link from "next/link";
import { promises as fs } from "fs";
import path from "path";
import { CHAMBER_ART, HANDS, PLATES, PLATE_BY_ID, type PlateStatus } from "@/art/plates";
import { DiamondRule, Headpiece } from "@/components/art/PlateArt";

export const metadata = { title: "Atelier — the Sanctum's art" };

const STATUS_ORDER: PlateStatus[] = ["live", "approved", "draft", "planned"];
const STATUS_LABEL: Record<PlateStatus, string> = {
  live: "In the app",
  approved: "Approved, not yet placed",
  draft: "Drafts awaiting critique",
  planned: "Planned for Gemini",
};

const CHAMBER_NAMES: Record<string, string> = {
  mandami: "Postulant & Mandami",
  "atrium-1": "First Atrium",
  "atrium-2": "Second Atrium",
  "atrium-3": "Third Atrium",
  "degree-1": "First Degree",
  "degree-2": "Second Degree",
  "degree-3": "Third Degree",
  "degree-4": "Fourth Degree",
  "degree-5": "Fifth Degree",
  "degree-6": "Sixth Degree",
  "degree-7": "Seventh Degree",
  "degree-8": "Eighth Degree",
  "degree-9": "Ninth Degree",
  "degree-10": "Tenth Degree",
};

async function readDiagramManifest(): Promise<{ file: string; kind: string }[]> {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "public/assets/diagrams-plate/manifest.json"), "utf8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export default async function AtelierPage() {
  const diagrams = await readDiagramManifest();
  const counts = {
    gemini: PLATES.filter((p) => p.source === "gemini" && p.file).length,
    planned: PLATES.filter((p) => p.status === "planned").length,
    historical: PLATES.filter((p) => p.source === "historical").length,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Headpiece />
      <h1 className="mt-5 text-center font-display text-4xl sm:text-5xl">
        <span className="text-[var(--rubric)]">A</span>telier
      </h1>
      <p className="mx-auto mt-3 max-w-2xl text-center font-serif-reading text-lg text-[var(--text-secondary)]">
        Every plate in the Sanctum: where it came from, which hand made it, where it hangs, and what is still to be painted.
      </p>
      <DiamondRule className="mx-auto mt-6 max-w-sm" />

      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Historical plates", counts.historical],
          ["Painted in Gemini", counts.gemini],
          ["Planned in Gemini", counts.planned],
          ["Monograph diagrams printed", diagrams.length],
        ].map(([label, n]) => (
          <div key={label as string} className="plate-mark text-center">
            <div className="font-display text-4xl">{n}</div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">{label}</div>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="fraktur-band rubric-first font-display text-3xl">The chambers</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Which plate leads each chamber, and which hands paint it.</p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(CHAMBER_ART).map(([slug, art]) => {
            const p = PLATE_BY_ID[art.hero];
            return (
              <Link key={slug} href={`/curriculum/${slug}`} className="group flex gap-4 rounded-sm bg-[var(--bg-elevated)] p-3 shadow-sm ring-1 ring-[var(--border-subtle)] transition hover:ring-[var(--accent-gold)]">
                {p?.file && <img src={p.file} alt="" className="ink-print h-28 w-24 flex-none object-cover object-top" loading="lazy" />}
                <div className="min-w-0">
                  <div className="font-display text-lg leading-tight group-hover:text-[var(--rubric)]">{CHAMBER_NAMES[slug] ?? slug}</div>
                  <div className="mt-1 font-display text-sm italic text-[var(--text-secondary)]">{p?.title}</div>
                  <div className="mt-2 font-fell-sc text-xs text-[var(--accent-gold)]">
                    {HANDS[art.lead].name} · {HANDS[art.second].name}
                    {art.border ? " · gold border" : ""}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {STATUS_ORDER.map((status) => {
        const plates = PLATES.filter((p) => p.status === status);
        if (plates.length === 0) return null;
        return (
          <section key={status} className="mt-14">
            <h2 className="fraktur-band rubric-first font-display text-3xl">{STATUS_LABEL[status]}</h2>
            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {plates.map((p) => (
                <article key={p.id} className="flex flex-col rounded-sm bg-[var(--bg-elevated)] p-4 shadow-sm ring-1 ring-[var(--border-subtle)]">
                  {p.file ? (
                    <div className="flex h-56 items-center justify-center bg-[var(--bg-canvas)]">
                      <img src={p.file} alt={p.title} className={p.print === "multiply" ? "ink-print max-h-56 w-auto" : "max-h-56 w-auto"} loading="lazy" />
                    </div>
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-[var(--bg-canvas)] font-display italic text-[var(--text-muted)]">
                      Not yet painted
                    </div>
                  )}
                  <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold">
                    <span className={p.source === "gemini" ? "text-[#2b4c9b]" : "text-[var(--accent-gold)]"}>
                      {p.source === "gemini" ? "Gemini" : "Historical"}
                    </span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="text-[var(--text-secondary)]">{HANDS[p.hand].name}</span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="text-[var(--text-secondary)]">{p.role}</span>
                  </div>
                  <h3 className="mt-1 font-display text-xl leading-tight">{p.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                    {p.work}
                    {p.year ? `, ${p.year}` : ""}
                    {p.collection ? ` · ${p.collection}` : ""}
                    {p.rights ? ` · ${p.rights}` : ""}
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">Used in: </span>
                    {p.usedIn.join(" · ")}
                  </p>
                  {p.notes && <p className="mt-1 text-sm italic text-[var(--text-secondary)]">{p.notes}</p>}
                  {p.prompt && (
                    <details className="mt-3 text-sm">
                      <summary className="cursor-pointer font-semibold text-[var(--rubric)]">Gemini prompt</summary>
                      <p className="mt-2 select-all rounded-sm bg-[var(--bg-canvas)] p-3 font-serif-reading leading-relaxed">{p.prompt}</p>
                    </details>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
