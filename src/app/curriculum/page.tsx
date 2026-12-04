import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { getSectionsWithDegrees } from "@/db/queries";

export const dynamic = "force-dynamic";

export default async function CurriculumPage() {
  const sections = await getSectionsWithDegrees();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-gold)]">
          Complete Order Progression
        </span>
        <h1 className="font-display mt-2 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
          The AMORC Curriculum
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Every monograph, initiation, analytical series, manifesto, and Wisdom of the Masters fragment — organized by traditional Order section and degree.
        </p>
      </div>

      <div className="mt-8 space-y-10">
        {sections.map((sec) => (
          <section key={sec.id} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  {sec.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{sec.description}</p>
              </div>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {sec.degrees.length} {sec.degrees.length === 1 ? "stage" : "degrees"}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sec.degrees.map((deg) => (
                <Link
                  key={deg.id}
                  href={`/curriculum/${deg.slug}`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition hover:border-[var(--border-strong)] hover:shadow-md"
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ backgroundColor: deg.accentColor }}
                  />
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        {deg.traditionalTitle ?? sec.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                        <BookOpen className="h-3.5 w-3.5" /> {deg.lessons.length}
                      </span>
                    </div>
                    <h3 className="font-display mt-1.5 text-xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
                      {deg.title}
                    </h3>
                    {deg.motto && (
                      <p className="font-serif-reading mt-1 italic text-xs text-[var(--text-muted)]">
                        &ldquo;{deg.motto}&rdquo;
                      </p>
                    )}
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {deg.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-medium text-[var(--accent-primary)]">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Open Portal
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
