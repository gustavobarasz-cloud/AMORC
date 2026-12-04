import Link from "next/link";
import { Search, ArrowRight, Clock } from "lucide-react";
import { getSectionsWithDegrees, searchCurriculum } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; degree?: string; archetype?: string }>;
}) {
  const sp = await searchParams;
  const query = (sp.q ?? "").trim();
  const degreeFilter = sp.degree ?? "";
  const archetypeFilter = sp.archetype ?? "";

  const [sections, results] = await Promise.all([
    getSectionsWithDegrees(),
    query.length >= 2
      ? searchCurriculum({
          query,
          degreeSlug: degreeFilter || undefined,
          archetype: archetypeFilter || undefined,
          limit: 50,
        })
      : Promise.resolve([]),
  ]);

  const allDegrees = sections.flatMap((s) => s.degrees);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-gold)]">
          SQLite FTS5 Full-Text Index
        </span>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
          Search the Archives
        </h1>

        <form action="/search" method="GET" className="mt-5 grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              name="q"
              defaultValue={query}
              placeholder="Search teachings, concepts, philosophers, or experiments..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)]"
            />
          </div>
          <select
            name="degree"
            defaultValue={degreeFilter}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2.5 text-xs text-[var(--text-primary)] sm:col-span-3"
          >
            <option value="">All Degrees</option>
            {allDegrees.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-sm font-medium text-[var(--bg-canvas)] hover:opacity-90 sm:col-span-3"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mt-6">
        {query.length < 2 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
            Enter at least 2 characters to search across every Monograph, Initiation, Manifesto, Fragment, Concurrence, and Summary.
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
            No lessons matched &ldquo;{query}&rdquo;. Try broader keywords or clear the degree filter.
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-muted)]">
              Showing {results.length} ranked matches for &ldquo;{query}&rdquo;
            </p>
            {results.map((hit) => (
              <Link
                key={hit.slug}
                href={`/read/${hit.slug}`}
                className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition hover:border-[var(--border-strong)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                      style={{ backgroundColor: hit.accentColor }}
                    >
                      {hit.degreeTitle}
                    </span>
                    <span className="font-mono-tech text-xs text-[var(--text-muted)]">
                      {hit.numberLabel}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" /> ~{hit.estimatedMinutes} min
                  </span>
                </div>
                <h2 className="font-display mt-2 text-xl font-semibold text-[var(--text-primary)]">
                  {hit.title}
                </h2>
                {hit.snippet && (
                  <p
                    className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] [&_mark]:rounded [&_mark]:bg-[var(--highlight-gold)] [&_mark]:px-1 [&_mark]:text-[var(--text-primary)]"
                    dangerouslySetInnerHTML={{ __html: hit.snippet }}
                  />
                )}
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)]">
                  Open in Sanctum Reader <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
