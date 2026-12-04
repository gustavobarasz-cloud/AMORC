"""Build data/sanctum.db (SQLite + FTS5) and generate etl/audit_report.md."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path

from build_knowledge_graph import CONCEPTS, extract_lesson_concepts
from classify import DEGREES, SECTIONS
from parse_pdfs import ParsedLesson, ParsedSourceFile, parse_pdf_file

ROOT_DIR = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT_DIR / "source_pdfs" / "manifest.json"
DB_PATH = ROOT_DIR / "data" / "sanctum.db"
AUDIT_PATH = ROOT_DIR / "etl" / "audit_report.md"


DDL = """
PRAGMA journal_mode = DELETE;
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS lessons_fts;
DROP TABLE IF EXISTS lesson_concepts;
DROP TABLE IF EXISTS concepts;
DROP TABLE IF EXISTS summary_cards;
DROP TABLE IF EXISTS practices;
DROP TABLE IF EXISTS concurrences;
DROP TABLE IF EXISTS lesson_blocks;
DROP TABLE IF EXISTS lessons;
DROP TABLE IF EXISTS source_files;
DROP TABLE IF EXISTS degrees;
DROP TABLE IF EXISTS sections;

CREATE TABLE sections (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    accent_color TEXT NOT NULL
);

CREATE TABLE degrees (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    section_id TEXT NOT NULL REFERENCES sections(id),
    order_index INTEGER NOT NULL,
    title TEXT NOT NULL,
    traditional_title TEXT,
    motto TEXT,
    summary TEXT NOT NULL,
    emblem_path TEXT,
    emblem_note TEXT,
    accent_color TEXT NOT NULL
);

CREATE TABLE source_files (
    id TEXT PRIMARY KEY,
    gdrive_file_id TEXT NOT NULL UNIQUE,
    filename TEXT NOT NULL,
    folder_source TEXT NOT NULL,
    revision_date TEXT,
    catalog_code TEXT,
    copyright_year TEXT,
    page_count INTEGER NOT NULL,
    archetype TEXT NOT NULL,
    parse_status TEXT NOT NULL
);

CREATE TABLE lessons (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    degree_id TEXT NOT NULL REFERENCES degrees(id),
    source_file_id TEXT NOT NULL REFERENCES source_files(id),
    gdrive_file_id TEXT NOT NULL,
    archetype TEXT NOT NULL,
    number_label TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    greeting TEXT,
    signoff TEXT,
    emblem_note TEXT,
    word_count INTEGER NOT NULL DEFAULT 0,
    estimated_minutes INTEGER NOT NULL DEFAULT 10,
    order_index INTEGER NOT NULL,
    has_concurrence INTEGER NOT NULL DEFAULT 0,
    has_practical_app INTEGER NOT NULL DEFAULT 0,
    has_summary INTEGER NOT NULL DEFAULT 0,
    interactive_lab_slug TEXT,
    page_start INTEGER NOT NULL DEFAULT 1,
    page_end INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX idx_lessons_degree_order ON lessons(degree_id, order_index);
CREATE INDEX idx_lessons_archetype ON lessons(archetype);

CREATE TABLE lesson_blocks (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    part TEXT NOT NULL,
    block_type TEXT NOT NULL,
    heading_text TEXT,
    content_md TEXT NOT NULL,
    asset_path TEXT,
    order_index INTEGER NOT NULL
);

CREATE INDEX idx_blocks_lesson_order ON lesson_blocks(lesson_id, order_index);

CREATE TABLE concurrences (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    kind TEXT NOT NULL,
    author_name TEXT NOT NULL,
    author_era TEXT,
    source_work TEXT,
    intro_text TEXT NOT NULL,
    quote_text TEXT NOT NULL
);

CREATE INDEX idx_concurrences_author ON concurrences(author_name);
CREATE INDEX idx_concurrences_lesson ON concurrences(lesson_id);

CREATE TABLE practices (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    degree_id TEXT NOT NULL REFERENCES degrees(id),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    source_section TEXT NOT NULL,
    instructions_md TEXT NOT NULL,
    vowel_sound TEXT,
    suggested_minutes INTEGER NOT NULL DEFAULT 10,
    materials_json TEXT NOT NULL DEFAULT '[]',
    interactive_lab_slug TEXT
);

CREATE INDEX idx_practices_degree ON practices(degree_id);
CREATE INDEX idx_practices_category ON practices(category);

CREATE TABLE summary_cards (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    degree_id TEXT NOT NULL REFERENCES degrees(id),
    order_index INTEGER NOT NULL,
    principle_text TEXT NOT NULL,
    prompt_question TEXT NOT NULL
);

CREATE INDEX idx_summary_cards_lesson ON summary_cards(lesson_id, order_index);

CREATE TABLE concepts (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    term TEXT NOT NULL,
    aliases_json TEXT NOT NULL DEFAULT '[]',
    category TEXT NOT NULL,
    short_definition TEXT NOT NULL,
    evolution_summary TEXT NOT NULL
);

CREATE TABLE lesson_concepts (
    id TEXT PRIMARY KEY,
    lesson_id TEXT NOT NULL REFERENCES lessons(id),
    concept_id TEXT NOT NULL REFERENCES concepts(id),
    mention_count INTEGER NOT NULL DEFAULT 1,
    is_primary INTEGER NOT NULL DEFAULT 0,
    excerpt TEXT NOT NULL
);

CREATE UNIQUE INDEX idx_lesson_concept_unique ON lesson_concepts(lesson_id, concept_id);
CREATE INDEX idx_lc_concept ON lesson_concepts(concept_id);

CREATE VIRTUAL TABLE lessons_fts USING fts5(
    lesson_id UNINDEXED,
    slug UNINDEXED,
    title,
    degree_title,
    body_text,
    concurrence_text,
    summary_text,
    tokenize = 'porter unicode61'
);
"""


def build_database() -> dict:
    if not MANIFEST_PATH.exists():
        raise FileNotFoundError(f"Manifest not found at {MANIFEST_PATH}. Run sync_gdrive.py first.")

    entries = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if DB_PATH.exists():
        DB_PATH.unlink()

    conn = sqlite3.connect(DB_PATH)
    conn.executescript(DDL)

    # Seed sections
    for s in SECTIONS:
        conn.execute(
            "INSERT INTO sections (id, slug, name, description, order_index, accent_color) VALUES (?, ?, ?, ?, ?, ?)",
            (s.id, s.slug, s.name, s.description, s.order_index, s.accent_color),
        )

    # Seed degrees (emblem_path updated if extracted)
    deg_id_by_slug = {d.slug: d.id for d in DEGREES}
    deg_title_by_slug = {d.slug: d.title for d in DEGREES}
    for d in DEGREES:
        emblem_rel = f"/assets/emblems/{d.slug}.webp"
        emblem_exists = (ROOT_DIR / "public" / emblem_rel.lstrip("/")).exists()
        conn.execute(
            """INSERT INTO degrees
               (id, slug, section_id, order_index, title, traditional_title, motto, summary, emblem_path, emblem_note, accent_color)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                d.id,
                d.slug,
                d.section_id,
                d.order_index,
                d.title,
                d.traditional_title,
                d.motto,
                d.summary,
                emblem_rel if emblem_exists else None,
                None,
                d.accent_color,
            ),
        )

    # Seed concepts
    for c in CONCEPTS:
        conn.execute(
            """INSERT INTO concepts (id, slug, term, aliases_json, category, short_definition, evolution_summary)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (
                f"con-{c.slug}",
                c.slug,
                c.term,
                json.dumps(c.aliases),
                c.category,
                c.short_definition,
                c.evolution_summary,
            ),
        )

    parsed_sources: list[ParsedSourceFile] = []
    parsed_lessons: list[ParsedLesson] = []
    seen_lesson_slugs: set[str] = set()
    failures: list[tuple[str, str]] = []

    for idx, entry in enumerate(entries):
        try:
            src, lessons = parse_pdf_file(entry, ROOT_DIR, idx * 100)
            parsed_sources.append(src)
            for les in lessons:
                # Ensure unique slug
                orig_slug = les.slug
                suffix = 2
                while les.slug in seen_lesson_slugs:
                    les.slug = f"{orig_slug}-{suffix}"
                    les.id = f"les-{les.slug}"
                    suffix += 1
                seen_lesson_slugs.add(les.slug)
                parsed_lessons.append(les)
        except Exception as exc:
            failures.append((entry.get("filename", "?"), str(exc)))

    # Refresh degree emblem paths & notes after parsing
    degree_emblem_notes: dict[str, str] = {}
    for les in parsed_lessons:
        if les.emblem_note and les.degree_slug not in degree_emblem_notes:
            degree_emblem_notes[les.degree_slug] = les.emblem_note

    for d in DEGREES:
        emblem_rel = f"/assets/emblems/{d.slug}.webp"
        emblem_exists = (ROOT_DIR / "public" / emblem_rel.lstrip("/")).exists()
        conn.execute(
            "UPDATE degrees SET emblem_path = ?, emblem_note = ? WHERE id = ?",
            (emblem_rel if emblem_exists else None, degree_emblem_notes.get(d.slug), d.id),
        )

    # Insert source_files
    for src in parsed_sources:
        conn.execute(
            """INSERT INTO source_files
               (id, gdrive_file_id, filename, folder_source, revision_date, catalog_code, copyright_year, page_count, archetype, parse_status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                src.id,
                src.gdrive_file_id,
                src.filename,
                src.folder_source,
                src.revision_date,
                src.catalog_code,
                src.copyright_year,
                src.page_count,
                src.archetype,
                src.parse_status,
            ),
        )

    # Insert lessons, blocks, concurrences, practices, summary_cards, concepts, FTS5
    total_blocks = 0
    total_concurrences = 0
    total_practices = 0
    total_summaries = 0
    total_concepts_links = 0
    empty_lessons: list[str] = []

    for les in parsed_lessons:
        deg_id = deg_id_by_slug[les.degree_slug]
        body_text_parts = [bl.content_md for bl in les.blocks if bl.block_type != "diagram"]
        full_body_text = "\n\n".join(body_text_parts)
        word_count = len(full_body_text.split())
        est_minutes = max(2, round(word_count / 190))

        if word_count == 0 and not les.blocks:
            empty_lessons.append(les.slug)

        conn.execute(
            """INSERT INTO lessons
               (id, slug, degree_id, source_file_id, gdrive_file_id, archetype, number_label, title, subtitle,
                greeting, signoff, emblem_note, word_count, estimated_minutes, order_index,
                has_concurrence, has_practical_app, has_summary, interactive_lab_slug, page_start, page_end)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                les.id,
                les.slug,
                deg_id,
                les.source_file_id,
                les.gdrive_file_id,
                les.archetype,
                les.number_label,
                les.title,
                les.subtitle,
                les.greeting,
                les.signoff,
                les.emblem_note,
                word_count,
                est_minutes,
                les.order_index,
                1 if les.concurrences else 0,
                1 if any(bl.part == "practical_app" for bl in les.blocks) else 0,
                1 if les.summary_cards else 0,
                les.interactive_lab_slug,
                les.page_start,
                les.page_end,
            ),
        )

        for bl in les.blocks:
            conn.execute(
                """INSERT INTO lesson_blocks
                   (id, lesson_id, part, block_type, heading_text, content_md, asset_path, order_index)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    f"blk-{les.id}-{bl.order_index}",
                    les.id,
                    bl.part,
                    bl.block_type,
                    bl.heading_text,
                    bl.content_md,
                    bl.asset_path,
                    bl.order_index,
                ),
            )
            total_blocks += 1

        conc_texts: list[str] = []
        for idx_c, conc in enumerate(les.concurrences):
            conn.execute(
                """INSERT INTO concurrences
                   (id, lesson_id, kind, author_name, author_era, source_work, intro_text, quote_text)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    f"conc-{les.id}-{idx_c}",
                    les.id,
                    conc.kind,
                    conc.author_name,
                    conc.author_era,
                    conc.source_work,
                    conc.intro_text,
                    conc.quote_text,
                ),
            )
            conc_texts.append(f"{conc.author_name} {conc.intro_text} {conc.quote_text}")
            total_concurrences += 1

        for idx_p, pr in enumerate(les.practices):
            conn.execute(
                """INSERT INTO practices
                   (id, lesson_id, degree_id, title, category, source_section, instructions_md, vowel_sound, suggested_minutes, materials_json, interactive_lab_slug)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    f"prac-{les.id}-{idx_p}",
                    les.id,
                    deg_id,
                    pr.title,
                    pr.category,
                    pr.source_section,
                    pr.instructions_md,
                    pr.vowel_sound,
                    pr.suggested_minutes,
                    json.dumps(pr.materials),
                    pr.interactive_lab_slug,
                ),
            )
            total_practices += 1

        sum_texts: list[str] = []
        for sc in les.summary_cards:
            conn.execute(
                """INSERT INTO summary_cards
                   (id, lesson_id, degree_id, order_index, principle_text, prompt_question)
                   VALUES (?, ?, ?, ?, ?, ?)""",
                (
                    f"sum-{les.id}-{sc.order_index}",
                    les.id,
                    deg_id,
                    sc.order_index,
                    sc.principle_text,
                    sc.prompt_question,
                ),
            )
            sum_texts.append(sc.principle_text)
            total_summaries += 1

        # Knowledge graph concept links
        search_corpus = f"{les.title}\n{full_body_text}"
        lc_rows = extract_lesson_concepts(les.id, search_corpus)
        for lc in lc_rows:
            conn.execute(
                """INSERT INTO lesson_concepts (id, lesson_id, concept_id, mention_count, is_primary, excerpt)
                   VALUES (?, ?, ?, ?, ?, ?)""",
                (
                    lc["id"],
                    lc["lesson_id"],
                    lc["concept_id"],
                    lc["mention_count"],
                    1 if lc["is_primary"] else 0,
                    lc["excerpt"],
                ),
            )
            total_concepts_links += 1

        # FTS5 index row
        conn.execute(
            """INSERT INTO lessons_fts (lesson_id, slug, title, degree_title, body_text, concurrence_text, summary_text)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (
                les.id,
                les.slug,
                les.title,
                deg_title_by_slug[les.degree_slug],
                full_body_text,
                "\n".join(conc_texts),
                "\n".join(sum_texts),
            ),
        )

    conn.commit()
    conn.close()

    # Count assets
    diagrams_count = len(list((ROOT_DIR / "public" / "assets" / "diagrams").glob("*.webp")))
    emblems_count = len(list((ROOT_DIR / "public" / "assets" / "emblems").glob("*.webp")))
    db_size_mb = round(DB_PATH.stat().st_size / (1024 * 1024), 2)

    # Write Audit Report
    degree_counts = {}
    for les in parsed_lessons:
        degree_counts[les.degree_slug] = degree_counts.get(les.degree_slug, 0) + 1

    lines = [
        "# AMORC Digital Sanctum — ETL Audit Report",
        "",
        f"- **Manifest Entries**: {len(entries)}",
        f"- **Source PDFs Parsed**: {len(parsed_sources)}",
        f"- **Parse Failures**: {len(failures)}",
        f"- **Total Individual Lessons Created**: {len(parsed_lessons)}",
        f"- **Empty Lessons**: {len(empty_lessons)}",
        f"- **Total Structured Blocks**: {total_blocks}",
        f"- **Concurrences & Stories of Light**: {total_concurrences}",
        f"- **Extracted Practices & Exercises**: {total_practices}",
        f"- **Summary Review Cards**: {total_summaries}",
        f"- **Knowledge Graph Edges**: {total_concepts_links}",
        f"- **WebP Diagrams Extracted**: {diagrams_count}",
        f"- **WebP Degree Emblems Extracted**: {emblems_count}",
        f"- **SQLite DB Size (`data/sanctum.db`)**: {db_size_mb} MB",
        "",
        "## Lessons per Degree",
        "",
        "| Degree | Lessons |",
        "| :--- | ---: |",
    ]
    for d in DEGREES:
        lines.append(f"| {d.title} (`{d.slug}`) | {degree_counts.get(d.slug, 0)} |")

    if failures:
        lines.extend(["", "## Failures", ""])
        for fn, err in failures:
            lines.append(f"- `{fn}`: {err}")

    if empty_lessons:
        lines.extend(["", "## Empty Lessons", ""])
        for slug in empty_lessons:
            lines.append(f"- `{slug}`")

    AUDIT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print("\n".join(lines))

    return {
        "sources": len(parsed_sources),
        "failures": len(failures),
        "lessons": len(parsed_lessons),
        "empty_lessons": len(empty_lessons),
        "db_size_mb": db_size_mb,
    }


if __name__ == "__main__":
    build_database()
