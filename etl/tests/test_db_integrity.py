"""Automated integrity tests for data/sanctum.db and extracted WebP assets."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
DB_PATH = ROOT_DIR / "data" / "sanctum.db"
MANIFEST_PATH = ROOT_DIR / "source_pdfs" / "manifest.json"


def test_database_exists_and_populated():
    assert DB_PATH.exists(), "data/sanctum.db must exist"
    conn = sqlite3.connect(DB_PATH)
    try:
        manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        src_count = conn.execute("SELECT COUNT(*) FROM source_files").fetchone()[0]
        assert src_count == len(manifest), f"Expected {len(manifest)} source_files, got {src_count}"

        failures = conn.execute("SELECT COUNT(*) FROM source_files WHERE parse_status != 'ok'").fetchone()[0]
        assert failures == 0

        lesson_count = conn.execute("SELECT COUNT(*) FROM lessons").fetchone()[0]
        assert lesson_count >= 160, f"Expected >= 160 split lessons, got {lesson_count}"

        empty_count = conn.execute(
            """SELECT COUNT(*) FROM lessons l
               WHERE NOT EXISTS (SELECT 1 FROM lesson_blocks b WHERE b.lesson_id = l.id)"""
        ).fetchone()[0]
        assert empty_count == 0, f"Found {empty_count} lessons with zero blocks"
    finally:
        conn.close()


def test_concurrences_and_summaries_clean():
    conn = sqlite3.connect(DB_PATH)
    try:
        conc_count = conn.execute("SELECT COUNT(*) FROM concurrences").fetchone()[0]
        assert conc_count >= 40, f"Expected >= 40 concurrences, got {conc_count}"

        # Ensure "(continued on page N)" markers were stripped
        stray = conn.execute(
            "SELECT COUNT(*) FROM concurrences WHERE quote_text LIKE '%continued on page%'"
        ).fetchone()[0]
        assert stray == 0, "Found stray '(continued on page ...)' markers in stitched concurrences"

        sum_count = conn.execute("SELECT COUNT(*) FROM summary_cards").fetchone()[0]
        assert sum_count >= 200, f"Expected >= 200 summary cards, got {sum_count}"

        prac_count = conn.execute("SELECT COUNT(*) FROM practices").fetchone()[0]
        assert prac_count >= 40, f"Expected >= 40 practices, got {prac_count}"
    finally:
        conn.close()


def test_fts5_search_queries():
    conn = sqlite3.connect(DB_PATH)
    try:
        rows = conn.execute(
            "SELECT slug, title FROM lessons_fts WHERE lessons_fts MATCH 'Cosmic AND Keyboard' ORDER BY bm25(lessons_fts) LIMIT 5"
        ).fetchall()
        assert len(rows) > 0, "FTS5 should find Cosmic Keyboard"
        assert any("degree-1" in r[0] for r in rows)

        anax = conn.execute(
            "SELECT slug, title FROM lessons_fts WHERE lessons_fts MATCH 'Anaxagoras' LIMIT 5"
        ).fetchall()
        assert len(anax) > 0, "FTS5 should find Anaxagoras"
    finally:
        conn.close()


def test_assets_within_vercel_budget():
    assets_dir = ROOT_DIR / "public" / "assets"
    total_bytes = DB_PATH.stat().st_size
    if assets_dir.exists():
        for p in assets_dir.rglob("*"):
            if p.is_file():
                total_bytes += p.stat().st_size
    total_mb = total_bytes / (1024 * 1024)
    assert total_mb < 80, f"Bundle assets + DB ({total_mb:.2f} MB) exceeded 80 MB budget"
