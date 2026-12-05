"""Add the public-domain Historical Library to data/sanctum.db.

Reads etl/library/library.json and the gzipped OCR texts beside it, cuts each
text into leaves of roughly 450 words, indexes them for search, and links the
best-matching English leaves to each Degree through the shared concept list.
Only the library_* tables are touched, so it can run after build_db or alone.
"""

from __future__ import annotations

import gzip
import json
import re
import sqlite3
from collections import defaultdict
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
LIB_DIR = ROOT_DIR / "etl" / "library"
DB_PATH = ROOT_DIR / "data" / "sanctum.db"

LEAF_WORDS = 450
LINKS_PER_DEGREE = 5
LINK_SHELVES = {"manifestos", "amorc-books", "amorc-magazines"}

SHELVES = [
    ("manifestos", "Manifestos & Laws", "The Fama, the Confessio, the Chymical Wedding and the Laws of the Fraternity, 1615–1690."),
    ("plates", "Plate Books", "The Secret Figures of the Rosicrucians, 1785–1919, the great picture books of the Order."),
    ("amorc-books", "Early AMORC Books", "Books by H. Spencer Lewis from the Order's first years."),
    ("amorc-magazines", "AMORC Magazines", "The Mystic Triangle, the Rosicrucian Digest and the Rosicrucian Forum, 1925–1930."),
    ("other-groups", "Other Rosicrucian Groups", "Periodicals and manuals of other Rosicrucian bodies, 1869–1930, kept for comparison."),
]

DDL = """
DROP TABLE IF EXISTS library_fts;
DROP TABLE IF EXISTS library_degree_links;
DROP TABLE IF EXISTS library_leaves;
DROP TABLE IF EXISTS library_items;
DROP TABLE IF EXISTS library_shelves;
CREATE TABLE library_shelves (
    slug TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    order_index INTEGER NOT NULL
);
CREATE TABLE library_items (
    slug TEXT PRIMARY KEY,
    shelf_slug TEXT NOT NULL REFERENCES library_shelves(slug),
    title TEXT NOT NULL,
    year INTEGER,
    kind TEXT,
    author TEXT,
    language TEXT NOT NULL,
    source_url TEXT NOT NULL,
    drive_file_id TEXT,
    drive_has_pdf INTEGER NOT NULL DEFAULT 0,
    leaf_count INTEGER NOT NULL DEFAULT 0,
    word_count INTEGER NOT NULL DEFAULT 0,
    order_index INTEGER NOT NULL
);
CREATE TABLE library_leaves (
    rid INTEGER PRIMARY KEY,
    id TEXT NOT NULL UNIQUE,
    item_slug TEXT NOT NULL REFERENCES library_items(slug),
    leaf_no INTEGER NOT NULL,
    text TEXT NOT NULL
);
CREATE INDEX idx_leaves_item ON library_leaves(item_slug, leaf_no);
CREATE TABLE library_degree_links (
    id TEXT PRIMARY KEY,
    degree_id TEXT NOT NULL REFERENCES degrees(id),
    item_slug TEXT NOT NULL REFERENCES library_items(slug),
    leaf_no INTEGER NOT NULL,
    concept_term TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    order_index INTEGER NOT NULL
);
CREATE INDEX idx_lib_links_degree ON library_degree_links(degree_id, order_index);
CREATE VIRTUAL TABLE library_fts USING fts5(
    text,
    content = 'library_leaves',
    content_rowid = 'rid',
    tokenize = 'porter unicode61'
);
"""


def clean_text(raw: str) -> str:
    """Join OCR lines into paragraphs and mend words broken across lines."""
    t = raw.replace("\r", "").replace("ſ", "s").replace("⸗", "-")
    t = re.sub(r"-\s*\n\s*(?=[a-zäöüß])", "", t)  # hyphenated line breaks
    paras = re.split(r"\n\s*\n", t)
    out = []
    for p in paras:
        p = re.sub(r"\s*\n\s*", " ", p).strip()
        p = re.sub(r"[ \t]{2,}", " ", p)
        if len(p) > 1:
            out.append(p)
    return "\n\n".join(out)


def cut_leaves(text: str) -> list[str]:
    leaves, cur, n = [], [], 0
    for p in text.split("\n\n"):
        w = len(p.split())
        if n and n + w > LEAF_WORDS:
            leaves.append("\n\n".join(cur))
            cur, n = [], 0
        cur.append(p)
        n += w
    if cur:
        leaves.append("\n\n".join(cur))
    return leaves


def legible(text: str) -> bool:
    words = re.findall(r"[A-Za-z]+", text)
    if len(words) < 60:
        return False
    good = sum(1 for w in words if len(w) > 2 and w.isalpha() and (w.islower() or w.istitle()))
    return good / len(words) > 0.6


def excerpt_around(text: str, term: str, width: int = 300) -> str:
    flat = text.replace("\n\n", " ")
    i = flat.lower().find(term.lower())
    if i < 0:
        return flat[:width].rsplit(" ", 1)[0] + "…"
    start = max(0, flat.rfind(". ", 0, max(0, i - 40)) + 2)
    if i - start > width // 2:
        start = max(0, i - width // 2)
    end = min(len(flat), start + width)
    s = flat[start:end]
    if start > 0:
        s = "…" + s.split(" ", 1)[-1]
    if end < len(flat):
        s = s.rsplit(" ", 1)[0] + "…"
    return s


def build_library(db_path: Path = DB_PATH) -> dict:
    items = json.loads((LIB_DIR / "library.json").read_text(encoding="utf-8"))
    con = sqlite3.connect(db_path)
    con.executescript(DDL)
    for i, (slug, name, desc) in enumerate(SHELVES):
        con.execute("INSERT INTO library_shelves VALUES (?,?,?,?)", (slug, name, desc, i))

    concepts = [
        (r[0], r[1], [r[1]] + json.loads(r[2]))
        for r in con.execute("SELECT id, term, aliases_json FROM concepts")
    ]
    patterns = {
        cid: re.compile(r"\b(" + "|".join(re.escape(a) for a in sorted(set(al), key=len, reverse=True)) + r")\b", re.I)
        for cid, _, al in concepts
    }
    term_of = {cid: term for cid, term, _ in concepts}

    leaf_hits: list[tuple[str, int, str, dict[str, int], str]] = []
    total_leaves = 0
    for order, it in enumerate(items):
        leaves: list[str] = []
        gz = LIB_DIR / "texts" / f"{it['slug']}.txt.gz"
        if gz.exists():
            with gzip.open(gz, "rt", encoding="utf-8") as fh:
                leaves = cut_leaves(clean_text(fh.read()))
        con.execute(
            "INSERT INTO library_items VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (
                it["slug"], it["shelf"], it["title"], it.get("year"), it.get("kind"), it.get("author"),
                it["language"], it["source_url"], it.get("drive_file_id"), int(bool(it.get("drive_has_pdf"))),
                len(leaves), sum(len(l.split()) for l in leaves), order,
            ),
        )
        for n, text in enumerate(leaves, 1):
            lid = f"{it['slug']}#{n}"
            con.execute("INSERT INTO library_leaves (id, item_slug, leaf_no, text) VALUES (?,?,?,?)", (lid, it["slug"], n, text))
            total_leaves += 1
            if it["language"] == "English" and it["shelf"] in LINK_SHELVES and legible(text):
                hits = {}
                first = {}
                for cid, pat in patterns.items():
                    found = pat.findall(text)
                    if found:
                        hits[cid] = len(found)
                        first[cid] = found[0]
                if hits:
                    leaf_hits.append((it["slug"], n, text, hits, json.dumps(first)))

    con.execute("INSERT INTO library_fts(library_fts) VALUES ('rebuild')")

    # Degree weights from the monographs' own concept mentions.
    deg_weight: dict[str, dict[str, float]] = defaultdict(dict)
    for deg_id, cid, w in con.execute(
        """SELECT l.degree_id, lc.concept_id, SUM(lc.mention_count + 3*lc.is_primary)
           FROM lesson_concepts lc JOIN lessons l ON l.id = lc.lesson_id
           GROUP BY l.degree_id, lc.concept_id"""
    ):
        deg_weight[deg_id][cid] = float(w)
    # Favour what is distinctive to a degree over what every degree mentions.
    totals: dict[str, float] = defaultdict(float)
    for d in deg_weight.values():
        for cid, w in d.items():
            totals[cid] += w
    links = 0
    for deg_id, weights in deg_weight.items():
        norm = {cid: w / totals[cid] for cid, w in weights.items() if totals[cid]}
        scored = []
        for slug, n, text, hits, first_json in leaf_hits:
            s = sum(norm.get(cid, 0) * min(c, 6) for cid, c in hits.items())
            if len([c for c in hits if c in norm]) >= 2 and s > 0:
                best = max(hits, key=lambda c: norm.get(c, 0) * hits[c])
                scored.append((s, slug, n, text, best, json.loads(first_json)[best]))
        scored.sort(reverse=True)
        used_items: set[str] = set()
        used_words: list[set[str]] = []
        rank = 0
        for s, slug, n, text, cid, alias in scored:
            if slug in used_items:
                continue
            words = set(re.findall(r"[a-z]{4,}", text.lower()))
            # The magazines reprinted articles; skip a passage already shown from another issue.
            if any(len(words & w) / max(1, len(words | w)) > 0.45 for w in used_words):
                continue
            used_items.add(slug)
            used_words.append(words)
            con.execute(
                "INSERT INTO library_degree_links VALUES (?,?,?,?,?,?,?)",
                (f"{deg_id}:{slug}#{n}", deg_id, slug, n, term_of[cid], excerpt_around(text, alias), rank),
            )
            rank += 1
            links += 1
            if rank >= LINKS_PER_DEGREE:
                break
    con.commit()
    con.execute("VACUUM")
    con.close()
    stats = {"items": len(items), "leaves": total_leaves, "degree_links": links}
    print(f"[library] {stats}")
    return stats


if __name__ == "__main__":
    build_library()
