import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink, Search } from "lucide-react";
import { driveViewUrl, getLibraryItem, getLibraryLeaf, searchLibrary } from "@/db/library";
import { DiamondRule, Headpiece } from "@/components/art/PlateArt";

export const dynamic = "force-dynamic";

function Highlighted({ text, query }: { text: string; query: string }) {
  const terms = query
    .split(/\s+/)
    .map((t) => t.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter((t) => t.length > 1);
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 ? (
          <mark key={i} className="bg-[var(--highlight-gold)] text-[var(--text-primary)]">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default async function LibraryItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ itemSlug: string }>;
  searchParams: Promise<{ leaf?: string; q?: string }>;
}) {
  const { itemSlug } = await params;
  const sp = await searchParams;
  const item = await getLibraryItem(itemSlug);
  if (!item) notFound();

  const query = (sp.q ?? "").trim();
  const leafNo = Math.min(Math.max(1, Number(sp.leaf) || 1), Math.max(1, item.leafCount));
  const [text, hits] = await Promise.all([
    item.leafCount ? getLibraryLeaf(item.slug, leafNo) : Promise.resolve(null),
    query.length >= 2 ? searchLibrary(query, { itemSlug: item.slug, limit: 50 }) : Promise.resolve([]),
  ]);
  const paras = (text ?? "").split("\n\n").filter(Boolean);
  const lead = item.title.match(/^(\d{4}(?:-\d{2,4})?)\s+(.*)$/);
  const qs = (n: number) => `/library/${item.slug}?leaf=${n}${query ? `&q=${encodeURIComponent(query)}` : ""}`;

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href={`/library#${item.shelfSlug}`}
        className="inline-flex min-h-[44px] items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {item.shelfName}
      </Link>

      <header className="mt-2 text-center">
        <Headpiece className="mx-auto max-w-[260px]" />
        <p className="font-fell-sc mt-4 text-sm tracking-[0.2em] text-[var(--rubric,var(--accent-primary))]">
          {lead ? lead[1] : item.year}
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold leading-tight text-[var(--text-primary)] sm:text-4xl">
          {lead ? lead[2] : item.title}
        </h1>
        {item.author && (
          <p className="mt-2 text-xs text-[var(--text-muted)]">{item.author.split(";")[0].replace(/,\s*\d{4}-?\d{0,4}\.?$/, "")}</p>
        )}
        <DiamondRule className="mx-auto mt-5 max-w-xs" />
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {item.driveFileId && (
            <a
              href={driveViewUrl(item.driveFileId)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-4 text-xs font-medium text-[var(--bg-canvas)] hover:opacity-90"
            >
              {item.driveHasPdf ? "Open the scan in Drive" : "Open the text in Drive"} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            archive.org <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {item.leafCount > 0 ? (
        <>
          <form action={`/library/${item.slug}`} method="GET" className="relative mt-8">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              name="q"
              defaultValue={query}
              placeholder={`Search within this ${item.kind === "magazine" ? "issue" : "book"}`}
              aria-label="Search within this volume"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-3 pl-10 pr-4 text-sm text-[var(--text-primary)]"
            />
          </form>

          {query.length >= 2 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {hits.length === 0 && <span className="text-xs text-[var(--text-muted)]">Not found in this volume.</span>}
              {hits.map((h) => (
                <Link
                  key={h.leafNo}
                  href={qs(h.leafNo)}
                  className={`inline-flex min-h-[36px] items-center rounded-lg border px-2.5 text-xs ${
                    h.leafNo === leafNo
                      ? "border-[var(--accent-gold)] text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  leaf {h.leafNo}
                </Link>
              ))}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="font-fell-sc tracking-wider">
              Leaf {leafNo} of {item.leafCount}
            </span>
            <span>Text from the original scan, spelling as printed</span>
          </div>

          <div className={`mt-4 space-y-4 font-serif-reading text-[1.06rem] leading-[1.7] text-[var(--text-primary)] ${leafNo === 1 ? "illuminated-first" : ""}`}>
            {paras.map((p, i) => (
              <p key={i}>
                <Highlighted text={p} query={query} />
              </p>
            ))}
          </div>

          <nav aria-label="Leaves" className="mt-10 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
            {leafNo > 1 ? (
              <Link href={qs(leafNo - 1)} className="inline-flex min-h-[44px] items-center gap-1 text-sm text-[var(--accent-primary)]">
                <ArrowLeft className="h-4 w-4" /> Leaf {leafNo - 1}
              </Link>
            ) : (
              <span />
            )}
            <form action={`/library/${item.slug}`} method="GET" className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              {query && <input type="hidden" name="q" value={query} />}
              <label htmlFor="leaf-jump">Go to leaf</label>
              <input
                id="leaf-jump"
                name="leaf"
                type="number"
                min={1}
                max={item.leafCount}
                defaultValue={leafNo}
                className="h-11 w-20 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-center text-sm text-[var(--text-primary)]"
              />
            </form>
            {leafNo < item.leafCount ? (
              <Link href={qs(leafNo + 1)} className="inline-flex min-h-[44px] items-center gap-1 text-sm text-[var(--accent-primary)]">
                Leaf {leafNo + 1} <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </>
      ) : (
        <p className="mt-10 text-center font-serif-reading text-base italic text-[var(--text-secondary)]">
          This volume is a book of plates. Open the scan to turn its pages.
        </p>
      )}
    </article>
  );
}
