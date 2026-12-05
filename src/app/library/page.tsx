import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getLibraryShelves, searchLibrary, type LibraryItem } from "@/db/library";
import { PLATE_BY_ID } from "@/art/plates";
import { DiamondRule, PlateImage } from "@/components/art/PlateArt";

export const dynamic = "force-dynamic";

function ItemCard({ item }: { item: LibraryItem }) {
  const lead = item.title.match(/^(\d{4}(?:-\d{2,4})?)\s+(.*)$/);
  const date = lead ? lead[1] : item.year ? String(item.year) : "";
  const name = lead ? lead[2] : item.title;
  return (
    <Link
      href={`/library/${item.slug}`}
      className="group flex min-h-[44px] flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 transition hover:border-[var(--accent-gold)]"
    >
      <span className="font-fell-sc text-xs tracking-wider text-[var(--rubric,var(--accent-primary))]">{date}</span>
      <span className="font-display mt-0.5 text-base leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
        {name}
      </span>
      <span className="mt-1.5 text-[11px] text-[var(--text-muted)]">
        {[
          item.language !== "English" ? item.language : null,
          item.leafCount ? `${item.leafCount} ${item.leafCount === 1 ? "leaf" : "leaves"}` : "Plates only",
          item.driveHasPdf ? "Scan in Drive" : null,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </Link>
  );
}

function MagazineShelf({ items }: { items: LibraryItem[] }) {
  const byYear = new Map<string, LibraryItem[]>();
  for (const it of items) {
    const y = String(it.year ?? it.title.slice(0, 4));
    byYear.set(y, [...(byYear.get(y) ?? []), it]);
  }
  return (
    <div className="space-y-4">
      {[...byYear.entries()].map(([year, list]) => (
        <div key={year} className="grid gap-2 sm:grid-cols-[4.5rem_1fr] sm:items-baseline">
          <span className="font-fraktur text-2xl text-[var(--rubric,var(--accent-primary))]">{year}</span>
          {/* Mystic Triangle issues show their month alone; other titles keep their name. */}
          <div className="flex flex-wrap gap-2">
            {list.map((it) => {
              const short = it.title.replace(/^\d{4}(-\d{2})?\s+/, "").replace(/^The Mystic Triangle/, "Mystic Triangle");
              const month = it.title.match(/^\d{4}-(\d{2})/)?.[1];
              const label = month
                ? new Date(2000, Number(month) - 1, 1).toLocaleString("en", { month: "short" })
                : "";
              return (
                <Link
                  key={it.slug}
                  href={`/library/${it.slug}`}
                  title={it.title}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--text-secondary)] transition hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
                >
                  {label && <span className="font-fell-sc text-[var(--text-secondary)]">{label}</span>}
                  {!(label && short.startsWith("Mystic Triangle")) && <span>{short.replace(/ v\d+ n\d+$/, "")}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const [shelves, hits] = await Promise.all([
    getLibraryShelves(),
    query.length >= 2 ? searchLibrary(query, { limit: 40 }) : Promise.resolve([]),
  ]);
  const itemCount = shelves.reduce((n, s) => n + s.items.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="grid gap-6 border-b border-[var(--border-subtle)] pb-8 md:grid-cols-12 md:items-center">
        <div className="order-2 md:order-1 md:col-span-7">
          <span className="font-fell-sc text-sm tracking-[0.18em] text-[var(--rubric,var(--accent-primary))]">
            Bibliotheca
          </span>
          <h1 className="font-display rubric-first mt-1.5 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
            The Historical Library
          </h1>
          <p className="mt-2 max-w-xl font-serif-reading text-base leading-relaxed text-[var(--text-secondary)]">
            {itemCount} public-domain books, plate books and magazines, from the first printing of the Fama in 1615 to
            the Rosicrucian Digest of 1930. Every scan also sits in your Drive, in the AMORC folder.
          </p>
          <form action="/library" method="GET" className="relative mt-5 max-w-lg">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              name="q"
              defaultValue={query}
              placeholder="Search every page: cosmic keyboard, aura, Akhnaton…"
              aria-label="Search the Historical Library"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-3 pl-10 pr-4 text-sm text-[var(--text-primary)]"
            />
          </form>
        </div>
        <div className="order-1 md:order-2 md:col-span-5">
          <PlateImage
            plate={PLATE_BY_ID["khunrath-oratory-1609"]}
            eager
            caption="The Oratory-Laboratory · Khunrath, Amphitheatrum, 1609"
          />
        </div>
      </header>

      {shelves.length === 0 && (
        <p className="mt-8 text-sm text-[var(--text-muted)]">
          The library has not been built into this database yet. Run <code>npm run etl</code>.
        </p>
      )}

      {query.length >= 2 && (
        <section className="mt-8">
          <h2 className="font-display text-xl text-[var(--text-primary)]">
            {hits.length ? `Found on ${hits.length} leaves` : "Nothing found"} for “{query}”
          </h2>
          <ul className="mt-4 space-y-2">
            {hits.map((h) => (
              <li key={`${h.itemSlug}-${h.leafNo}`}>
                <Link
                  href={`/library/${h.itemSlug}?leaf=${h.leafNo}&q=${encodeURIComponent(query)}`}
                  className="group block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 hover:border-[var(--accent-gold)]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
                      {h.itemTitle}
                    </span>
                    <span className="font-fell-sc text-xs text-[var(--text-muted)]">leaf {h.leafNo}</span>
                  </div>
                  <p className="mt-1 font-serif-reading text-sm leading-relaxed text-[var(--text-secondary)]">
                    {h.snippet.split(/[«»]/).map((part, i) =>
                      i % 2 ? (
                        <mark key={i} className="bg-[var(--highlight-gold)] text-[var(--text-primary)]">
                          {part}
                        </mark>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    )}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <DiamondRule className="mt-10" />
        </section>
      )}

      <div className="mt-10 space-y-14">
        {shelves.map((shelf) => (
          <section key={shelf.slug} id={shelf.slug} aria-labelledby={`shelf-${shelf.slug}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id={`shelf-${shelf.slug}`}
                className="font-fraktur text-3xl text-[var(--text-primary)] sm:text-4xl"
              >
                {shelf.name}
              </h2>
              <span className="font-fell-sc text-xs tracking-wider text-[var(--text-muted)]">
                {shelf.items.length} {shelf.items.length === 1 ? "volume" : "volumes"}
              </span>
            </div>
            <p className="mt-1 max-w-2xl font-serif-reading text-sm italic text-[var(--text-secondary)]">
              {shelf.description}
            </p>
            <div className="mt-5">
              {shelf.slug === "amorc-magazines" ? (
                <MagazineShelf items={shelf.items} />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {shelf.items.map((it) => (
                    <ItemCard key={it.slug} item={it} />
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-14 flex items-center gap-1 text-xs text-[var(--text-muted)]">
        Each Degree&apos;s page shows the passages here that speak to its teaching.
        <Link href="/curriculum" className="inline-flex items-center gap-0.5 text-[var(--accent-primary)] hover:underline">
          Go to the Degrees <ArrowRight className="h-3 w-3" />
        </Link>
      </p>
    </div>
  );
}
