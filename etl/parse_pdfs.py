"""Coordinate-aware PyMuPDF parser for all AMORC PDF archetypes."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

import fitz  # PyMuPDF

from classify import DEGREE_MAP, FileClassification, classify_filename
from extract_assets import (
    extract_cover_emblem,
    extract_page_diagram,
    page_has_diagram_or_map,
)


@dataclass
class ParsedBlock:
    part: str  # prelude | concurrence | story_of_light | teaching | preliminary | ritual | practical_app | words_of_illumined | summary | emblem_note
    block_type: str  # heading | paragraph | blockquote | verse | callout | ritual_master | ritual_candidate | ritual_invocation | experiment | summary_point | diagram | checklist
    heading_text: Optional[str]
    content_md: str
    asset_path: Optional[str] = None
    order_index: int = 0


@dataclass
class ParsedConcurrence:
    kind: str  # concurrence | story_of_light
    author_name: str
    author_era: Optional[str]
    source_work: Optional[str]
    intro_text: str
    quote_text: str


@dataclass
class ParsedPractice:
    title: str
    category: str  # meditation | experiment | visualization | ritual | vowel_intonation | worksheet | reflection
    source_section: str
    instructions_md: str
    vowel_sound: Optional[str] = None
    suggested_minutes: int = 10
    materials: list[str] = field(default_factory=list)
    interactive_lab_slug: Optional[str] = None


@dataclass
class ParsedSummaryCard:
    order_index: int
    principle_text: str
    prompt_question: str


@dataclass
class ParsedLesson:
    id: str
    slug: str
    degree_slug: str
    source_file_id: str
    gdrive_file_id: str
    archetype: str
    number_label: str
    title: str
    subtitle: Optional[str]
    greeting: Optional[str]
    signoff: Optional[str]
    emblem_note: Optional[str]
    order_index: int
    page_start: int
    page_end: int
    interactive_lab_slug: Optional[str] = None
    blocks: list[ParsedBlock] = field(default_factory=list)
    concurrences: list[ParsedConcurrence] = field(default_factory=list)
    practices: list[ParsedPractice] = field(default_factory=list)
    summary_cards: list[ParsedSummaryCard] = field(default_factory=list)


@dataclass
class ParsedSourceFile:
    id: str
    gdrive_file_id: str
    filename: str
    folder_source: str
    revision_date: Optional[str]
    catalog_code: Optional[str]
    copyright_year: Optional[str]
    page_count: int
    archetype: str
    parse_status: str


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s[:90] or "lesson"


def clean_text(text: str) -> str:
    # Fix soft hyphens and normalize whitespace
    text = text.replace("\u00ad", "").replace("\uf0b7", "").replace("\u2022", "•")
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def extract_sorted_blocks(page: fitz.Page) -> list[dict]:
    """Return text blocks sorted top-to-bottom, left-to-right to avoid PDF stream ordering bugs."""
    d = page.get_text("dict")
    items: list[dict] = []
    page_h = page.rect.height
    page_w = page.rect.width

    for b in d.get("blocks", []):
        if b.get("type") != 0:
            continue
        x0, y0, x1, y1 = b["bbox"]
        lines_out: list[str] = []
        is_italic_all = True
        is_bold_start = False
        max_font_size = 0.0

        for line in b.get("lines", []):
            # Skip vertically rotated text in regular text extraction (handled in diagrams)
            dx, dy = line.get("dir", (1, 0))
            if abs(dy) > 0.7:
                continue
            span_texts: list[str] = []
            for sp in line.get("spans", []):
                t = sp.get("text", "")
                if not t:
                    continue
                sz = float(sp.get("size", 11))
                max_font_size = max(max_font_size, sz)
                flags = int(sp.get("flags", 0))
                font_name = str(sp.get("font", "")).lower()
                is_ital = bool(flags & 2) or "italic" in font_name or "oblique" in font_name
                is_bold = bool(flags & 16) or "bold" in font_name
                if t.strip() and not is_ital:
                    is_italic_all = False
                if not span_texts and is_bold and t.strip():
                    is_bold_start = True
                span_texts.append(t)
            line_str = "".join(span_texts).rstrip()
            if line_str.strip():
                lines_out.append(line_str)

        joined = "\n".join(lines_out).strip()
        if not joined:
            continue

        # Strip common running headers and isolated page numbers
        if y0 < page_h * 0.11:
            if "rosicrucian order" in joined.lower() and ("amorc" in joined.lower() or "section" in joined.lower()):
                continue
            if re.match(r"^(Atrium|Degree|Wisdom of the Masters|Fragment|Manifesto)\b", joined, re.I) and len(joined) < 90:
                # Keep header metadata separately when needed, strip from body
                if "Number" in joined or "Manifesto" in joined or "Fragment" in joined or "Initiation" in joined:
                    continue
        if y0 > page_h * 0.90 and re.match(r"^\d{1,3}$", joined.strip()):
            continue
        if re.match(r"^\d{1,3}$", joined.strip()) and (y0 < page_h * 0.12 or y0 > page_h * 0.88):
            continue
        if joined.strip() == "¶":
            continue

        items.append(
            {
                "x0": x0,
                "y0": y0,
                "x1": x1,
                "y1": y1,
                "text": joined,
                "is_italic_all": is_italic_all,
                "is_bold_start": is_bold_start,
                "max_font_size": max_font_size,
                "page_w": page_w,
                "page_h": page_h,
            }
        )

    items.sort(key=lambda item: (round(item["y0"], 1), round(item["x0"], 1)))
    return items


def join_wrapped_lines(raw_text: str) -> str:
    """Cleanly join PDF hard-wrapped lines while preserving intentional list bullets and short lines."""
    lines = [ln.strip() for ln in raw_text.splitlines() if ln.strip()]
    if not lines:
        return ""
    if len(lines) == 1:
        return clean_text(lines[0])

    # Detect poetic verse / hymn lines (many short lines starting uppercase without sentence wrap)
    avg_len = sum(len(ln) for ln in lines) / len(lines)
    if len(lines) >= 4 and avg_len < 52:
        return "\n".join(clean_text(ln) for ln in lines)

    merged: list[str] = []
    for ln in lines:
        if not merged:
            merged.append(ln)
        elif ln.startswith("•") or re.match(r"^\d+[\.)]\s", ln):
            merged.append("\n" + ln)
        elif merged[-1].endswith("-") and not merged[-1].endswith("—"):
            merged[-1] = merged[-1][:-1] + ln
        else:
            merged[-1] = merged[-1] + " " + ln
    return clean_text("\n".join(merged))


def detect_monograph_splits(doc: fitz.Document) -> list[tuple[int, int, str]]:
    """Split multi-monograph bundle PDFs into (start_page_0, end_page_0, label) ranges."""
    markers: list[tuple[int, str]] = []
    for pno in range(doc.page_count):
        txt = doc[pno].get_text("text")
        lines = [l.strip() for l in txt.splitlines() if l.strip()]
        head = "\n".join(lines[:6])
        # Pattern 1: "First Atrium No. 1\nCONCURRENCE" or "First Degree No. 2\nCONCURRENCE"
        m1 = re.search(
            r"((?:First|Second|Third|Fourth|Fifth|Sixth|Seventh|Eighth|Ninth|Tenth)\s+(?:Atrium|Degree)\s+No\.?\s*\d+)",
            head,
            re.I,
        )
        if m1 and "CONCURRENCE" in head.upper():
            markers.append((pno, clean_text(m1.group(1))))
            continue
        # Pattern 2: "Mandamus No. 2" or "Psychic Awakening No. 1" or "Analytical Series No. 1"
        m2 = re.search(
            r"((?:Mandamus|Psychic Awakening|Analytical Series)\s+(?:No\.?\s*)?\d+)",
            head,
            re.I,
        )
        if m2 and pno > 0 and "CONCURRENCE" in head.upper():
            markers.append((pno, clean_text(m2.group(1))))

    if len(markers) <= 1:
        end_p = doc.page_count - 1
        # Exclude trailing copyright cover if present
        if end_p > 0 and "consecrated to truth" in doc[end_p].get_text("text").lower():
            end_p -= 1
        label = markers[0][1] if markers else ""
        return [(0, max(0, end_p), label)]

    ranges: list[tuple[int, int, str]] = []
    for i, (start_p, label) in enumerate(markers):
        if i + 1 < len(markers):
            end_p = markers[i + 1][0] - 1
        else:
            end_p = doc.page_count - 1
            if end_p > start_p and "consecrated to truth" in doc[end_p].get_text("text").lower():
                end_p -= 1
        ranges.append((start_p, end_p, label))
    return ranges


def parse_concurrence_author(raw_sig: str) -> tuple[str, Optional[str]]:
    sig = re.sub(r"^[—–\-]+\s*", "", raw_sig.strip())
    era = None
    m = re.search(r"\(([^)]+)\)\s*$", sig)
    if m:
        era = m.group(1).strip()
        sig = sig[: m.start()].strip()
    return sig.title() if sig.isupper() else sig, era


def detect_vowel_sound(text: str) -> Optional[str]:
    m = re.search(r"\b([A-Z]{1,4}(?:-[A-Z]{1,4}){1,4})\b", text)
    if m:
        candidate = m.group(1)
        if candidate not in {"A-M-O-R-C", "R-C-U-I"}:
            return candidate
    return None


def make_summary_question(principle: str) -> str:
    clean_p = principle.strip().rstrip(".")
    return f"How does this principle apply in your study and daily observation: \"{clean_p[:140]}{'…' if len(clean_p) > 140 else ''}\"?"


def extract_cover_metadata(doc: fitz.Document, filename: str) -> tuple[Optional[str], Optional[str], str]:
    """Return (catalog_code, copyright_year, cover_title)."""
    if doc.page_count == 0:
        return None, None, filename
    p0_text = doc[0].get_text("text")
    yr_m = re.search(r"©\s*(\d{4})", p0_text)
    copyright_year = yr_m.group(1) if yr_m else None
    code_m = re.search(r"\b(\d{3})\s+\d{4}\b", p0_text)
    catalog_code = code_m.group(1) if code_m else None

    lines = [clean_text(l) for l in p0_text.splitlines() if clean_text(l)]
    filtered = [
        l
        for l in lines
        if l not in {"®", "MASTER", "MONOGRAPH", "ROSICRUCIAN ORDER", "AMORC", "ROSICRUCIAN ORDER, AMORC"}
        and not l.startswith("©")
        and "published by the grand lodge" not in l.lower()
        and "know thyself" not in l.lower()
    ]
    cover_title = " — ".join(filtered[:2]) if filtered else filename.replace(".pdf", "")
    return catalog_code, copyright_year, cover_title


def parse_single_lesson_range(
    doc: fitz.Document,
    source_file: ParsedSourceFile,
    classification: FileClassification,
    start_page: int,
    end_page: int,
    split_label: str,
    lesson_order_index: int,
    emblem_path: Optional[str],
) -> ParsedLesson:
    deg_def = DEGREE_MAP[classification.degree_slug]
    base_num = split_label or source_file.filename.replace(".pdf", "")
    base_num = re.sub(r"^\d{3}[a-z]?_", "", base_num)
    base_num = re.sub(r"_\d{4,6}(?:_copy)?$", "", base_num).replace("_", " ")

    raw_slug = f"{classification.degree_slug}-{split_label or source_file.filename.replace('.pdf', '')}"
    lesson_slug = slugify(raw_slug)
    lesson_id = f"les-{lesson_slug}"

    # Track section state as we scan sorted blocks across pages
    current_part = "prelude"
    concurrence_chunks: list[str] = []
    concurrence_author: Optional[str] = None
    concurrence_era: Optional[str] = None
    concurrence_kind = "concurrence"
    teaching_headings: list[str] = []
    greeting: Optional[str] = None
    signoff: Optional[str] = None
    emblem_notes: list[str] = []
    blocks: list[ParsedBlock] = []
    summary_cards: list[ParsedSummaryCard] = []
    practices: list[ParsedPractice] = []

    in_continued_concurrence = False
    block_idx = 0
    all_plain_text_parts: list[str] = []

    for pno in range(start_page, end_page + 1):
        page = doc[pno]
        raw_page_text = page.get_text("text")
        lower_page = raw_page_text.lower()

        # Skip cover/back cover/blank NOTES pages
        if pno == 0 and (
            "master monograph" in lower_page
            or "wisdom of the" in lower_page
            or "rosicrucian\ninitiation" in lower_page
            or "manifesto" in lower_page
        ) and len(raw_page_text) < 480:
            continue
        if "consecrated to truth" in lower_page and "not subject to sale" in lower_page:
            continue
        if raw_page_text.strip().startswith("NOTES"):
            continue
        if pno > 0 and len(raw_page_text.strip()) == 0:
            continue

        # Check for Initiation Report page inside an Initiation PDF
        if "initiation report" in lower_page and "membership no" in lower_page:
            continue

        sorted_blocks = extract_sorted_blocks(page)
        text_len = sum(len(b["text"]) for b in sorted_blocks)

        # Check if this page contains an embedded diagram / map / floorplan
        has_diag, rot_deg = page_has_diagram_or_map(page, text_len)
        diagram_asset: Optional[str] = None
        if has_diag:
            diagram_asset = extract_page_diagram(page, lesson_slug, pno + 1, rotate_deg=rot_deg)

        # If sideways diagram page (like Cosmic Keyboard pp 24-25), emit diagram block only
        if has_diag and rot_deg != 0 and diagram_asset:
            blocks.append(
                ParsedBlock(
                    part=current_part if current_part != "prelude" else "teaching",
                    block_type="diagram",
                    heading_text="Cosmic Keyboard / Diagram",
                    content_md=f"Diagram from page {pno + 1}",
                    asset_path=diagram_asset,
                    order_index=block_idx,
                )
            )
            block_idx += 1
            continue

        # Floorplan page (EAST/WEST/NORTH/SOUTH)
        if has_diag and all(w in raw_page_text for w in ("EAST", "WEST", "NORTH", "SOUTH")) and diagram_asset:
            blocks.append(
                ParsedBlock(
                    part="preliminary",
                    block_type="diagram",
                    heading_text="Sanctum Ritual Floorplan",
                    content_md="Symbolic orientation and movement diagram for the Sanctum Initiation.",
                    asset_path=diagram_asset,
                    order_index=block_idx,
                )
            )
            block_idx += 1
            continue

        # Regular flow blocks
        # On pages with a diagram + caption (like Route of the Exodus p.8 or Wave chart p.20)
        diagram_inserted_on_page = False

        for b in sorted_blocks:
            txt = join_wrapped_lines(b["text"])
            if not txt:
                continue

            # Ignore or strip inline continuation markers
            txt = re.sub(r"\s*\(continued on page\s+\d+\)", "", txt, flags=re.I).strip()
            if not txt:
                continue

            # Detect continued Concurrence / Story of Light block
            if re.match(r"^(Concurrence|The Story of Light)\s*\(continued\)$", txt, re.I):
                in_continued_concurrence = True
                continue

            # Detect major part transitions
            upper = txt.upper()
            if txt == "CONCURRENCE" or (upper.endswith("CONCURRENCE") and len(txt) < 40):
                current_part = "concurrence"
                concurrence_kind = "concurrence"
                in_continued_concurrence = False
                continue
            if txt == "The Story of Light":
                current_part = "story_of_light"
                concurrence_kind = "story_of_light"
                in_continued_concurrence = False
                continue
            if txt == "PRELIMINARY INSTRUCTIONS":
                current_part = "preliminary"
                in_continued_concurrence = False
                continue
            if txt == "RITUAL":
                current_part = "ritual"
                in_continued_concurrence = False
                continue
            if txt == "Practical Application":
                current_part = "practical_app"
                in_continued_concurrence = False
                if diagram_asset and not diagram_inserted_on_page:
                    blocks.append(
                        ParsedBlock(
                            part="practical_app",
                            block_type="diagram",
                            heading_text="Practical Application Illustration",
                            content_md="Visual diagram accompanying this Practical Application.",
                            asset_path=diagram_asset,
                            order_index=block_idx,
                        )
                    )
                    block_idx += 1
                    diagram_inserted_on_page = True
                continue
            if txt == "Words of the Illumined":
                current_part = "words_of_illumined"
                in_continued_concurrence = False
                continue
            if txt == "Summary of This Monograph":
                current_part = "summary"
                in_continued_concurrence = False
                continue

            # Greeting transitions from Concurrence/Intro into main Teaching
            if re.match(r"^(Dear Fratres and Sorores|Greetings, Veiled Prophet|Respected Member)", txt):
                greeting = txt
                in_continued_concurrence = False
                if current_part in ("prelude", "concurrence", "story_of_light"):
                    current_part = "teaching"
                continue

            # Signoff detection
            if re.match(r"^(With best wishes for Peace Profound|Sincerely and fraternally|YOUR CLASS MASTER|A Veiled Prophet|International Research Council)", txt):
                signoff = (signoff + "\n" + txt).strip() if signoff else txt
                continue
            if txt in {"Claudio Mazzucco", "Imperator", "YOUR CLASS MASTER", "A Veiled Prophet", "International Research Council"}:
                signoff = (signoff + " — " + txt).strip() if signoff else txt
                continue

            # Emblem NOTE:
            if txt.startswith("NOTE:"):
                emblem_notes.append(txt)
                blocks.append(
                    ParsedBlock(
                        part="emblem_note",
                        block_type="callout",
                        heading_text="Symbolism & Note",
                        content_md=txt,
                        order_index=block_idx,
                    )
                )
                block_idx += 1
                continue

            # Skip boilerplate summary intro & Unto Thee I Grant epigraph
            if txt.startswith("After carefully reading this monograph, read the following summary"):
                continue
            if "Unto Thee I Grant" in txt and len(txt) < 180:
                blocks.append(
                    ParsedBlock(
                        part=current_part,
                        block_type="blockquote",
                        heading_text=None,
                        content_md=txt,
                        order_index=block_idx,
                    )
                )
                block_idx += 1
                continue
            if txt == "* * *":
                continue

            # Handle Concurrence / Story of Light (initial or continued)
            if in_continued_concurrence or current_part in ("concurrence", "story_of_light"):
                # Signature line like "—DAVID HUME (1711–1776)"
                if re.match(r"^[—–\-]{1,2}\s*[A-Z][A-Za-z0-9\s\.\’'\-\(\)–]+$", txt) and len(txt) < 90:
                    author, era = parse_concurrence_author(txt)
                    concurrence_author = author
                    concurrence_era = era
                    in_continued_concurrence = False
                    continue
                concurrence_chunks.append(txt)
                all_plain_text_parts.append(txt)
                continue

            # Handle Summary bullets
            if current_part == "summary":
                summary_cards.append(
                    ParsedSummaryCard(
                        order_index=len(summary_cards) + 1,
                        principle_text=txt,
                        prompt_question=make_summary_question(txt),
                    )
                )
                blocks.append(
                    ParsedBlock(
                        part="summary",
                        block_type="summary_point",
                        heading_text=None,
                        content_md=txt,
                        order_index=block_idx,
                    )
                )
                block_idx += 1
                all_plain_text_parts.append(txt)
                continue

            # Detect thematic ALL-CAPS heading prefixes inside Teaching / Preliminary / Ritual
            # e.g. "SPIRIT: For centuries..." or "THE VIBRATIONS OF SPIRIT: Having seen..." or "EXPERIMENT: Moses is..."
            heading_match = re.match(r"^([A-Z][A-Z0-9\s,'’\-/&]{2,48}):\s*(.+)$", txt, re.S)
            if heading_match:
                h_title = heading_match.group(1).strip()
                rest = heading_match.group(2).strip()
                if h_title in {"EXPERIMENT", "EXERCISE", "MEDITATION", "PRACTICAL APPLICATION"}:
                    teaching_headings.append(h_title.title())
                    blocks.append(
                        ParsedBlock(
                            part="teaching" if current_part == "prelude" else current_part,
                            block_type="experiment",
                            heading_text=h_title.title(),
                            content_md=rest,
                            order_index=block_idx,
                        )
                    )
                    block_idx += 1
                    vowel = detect_vowel_sound(rest)
                    practices.append(
                        ParsedPractice(
                            title=f"{base_num}: {h_title.title()}",
                            category="vowel_intonation" if vowel else ("meditation" if "meditat" in rest.lower() else "experiment"),
                            source_section="inline",
                            instructions_md=rest,
                            vowel_sound=vowel,
                            suggested_minutes=15 if vowel else 10,
                        )
                    )
                else:
                    if h_title not in {"NOTE", "PS"}:
                        teaching_headings.append(h_title.title())
                    blocks.append(
                        ParsedBlock(
                            part="teaching" if current_part == "prelude" else current_part,
                            block_type="heading",
                            heading_text=h_title.title(),
                            content_md=h_title.title(),
                            order_index=block_idx,
                        )
                    )
                    block_idx += 1
                    blocks.append(
                        ParsedBlock(
                            part="teaching" if current_part == "prelude" else current_part,
                            block_type="paragraph",
                            heading_text=None,
                            content_md=rest,
                            order_index=block_idx,
                        )
                    )
                    block_idx += 1
                all_plain_text_parts.append(txt)
                continue

            # Detect standalone subheadings (e.g., "Sanctum Preparation:", "PYTHAGORAS", "HYMN TO ATON")
            if len(txt) < 65 and (txt.endswith(":") or txt.isupper()) and not txt.startswith("Class Master") and not txt.startswith("Candidate"):
                blocks.append(
                    ParsedBlock(
                        part="teaching" if current_part == "prelude" else current_part,
                        block_type="heading",
                        heading_text=txt.rstrip(":"),
                        content_md=txt.rstrip(":"),
                        order_index=block_idx,
                    )
                )
                block_idx += 1
                continue

            # Handle Ceremonial Initiation turns
            if current_part == "ritual":
                if txt.startswith("Class Master:"):
                    body = txt[len("Class Master:") :].strip()
                    blocks.append(
                        ParsedBlock(
                            part="ritual",
                            block_type="ritual_master",
                            heading_text="Class Master",
                            content_md=body,
                            order_index=block_idx,
                        )
                    )
                    block_idx += 1
                    all_plain_text_parts.append(body)
                    continue
                if txt.startswith("Candidate:"):
                    body = txt[len("Candidate:") :].strip()
                    blocks.append(
                        ParsedBlock(
                            part="ritual",
                            block_type="ritual_candidate",
                            heading_text="Candidate",
                            content_md=body,
                            order_index=block_idx,
                        )
                    )
                    block_idx += 1
                    all_plain_text_parts.append(body)
                    continue

            # Determine block_type
            b_type = "paragraph"
            if b["is_italic_all"] and len(txt) > 25:
                b_type = "ritual_invocation" if current_part == "ritual" else "blockquote"
            elif "\n" in txt and txt.count("\n") >= 3:
                b_type = "verse"

            target_part = "teaching" if current_part == "prelude" else current_part
            blocks.append(
                ParsedBlock(
                    part=target_part,
                    block_type=b_type,
                    heading_text=None,
                    content_md=txt,
                    order_index=block_idx,
                )
            )
            block_idx += 1
            all_plain_text_parts.append(txt)

        # If page had a diagram not yet inserted (e.g., diagram-only or map page)
        if has_diag and diagram_asset and not diagram_inserted_on_page and not any(
            bl.asset_path == diagram_asset for bl in blocks
        ):
            blocks.append(
                ParsedBlock(
                    part="practical_app" if current_part == "practical_app" else "teaching",
                    block_type="diagram",
                    heading_text="Illustration / Diagram",
                    content_md=f"Diagram from page {pno + 1}",
                    asset_path=diagram_asset,
                    order_index=block_idx,
                )
            )
            block_idx += 1

    # Assemble stitched Concurrence / Story of Light
    concurrences: list[ParsedConcurrence] = []
    if concurrence_chunks:
        intro_text = concurrence_chunks[0] if len(concurrence_chunks) > 1 else ""
        quote_text = "\n\n".join(concurrence_chunks[1:]) if len(concurrence_chunks) > 1 else concurrence_chunks[0]
        concurrences.append(
            ParsedConcurrence(
                kind=concurrence_kind,
                author_name=concurrence_author or "Rosicrucian Archives",
                author_era=concurrence_era,
                source_work=None,
                intro_text=intro_text,
                quote_text=quote_text,
            )
        )
        # Insert concurrence block right at the front
        blocks.insert(
            0,
            ParsedBlock(
                part=concurrence_kind,
                block_type="blockquote",
                heading_text=f"{'The Story of Light' if concurrence_kind == 'story_of_light' else 'Concurrence'} — {concurrence_author or 'Archives'}",
                content_md=(intro_text + "\n\n" + quote_text).strip(),
                order_index=-1,
            ),
        )
        for idx, bl in enumerate(blocks):
            bl.order_index = idx

    # Capture Practical Application blocks as a practice if no explicit inline experiment was captured
    practical_blocks = [bl for bl in blocks if bl.part == "practical_app" and bl.block_type in ("paragraph", "heading", "verse", "blockquote")]
    if practical_blocks and not any(pr.source_section == "practical_app" for pr in practices):
        prac_md = "\n\n".join(bl.content_md for bl in practical_blocks[:8])
        lower_prac = prac_md.lower()
        cat = "experiment"
        if "meditat" in lower_prac or "sanctum" in lower_prac:
            cat = "meditation"
        elif "visualiz" in lower_prac:
            cat = "visualization"
        elif "theosophical reduction" in lower_prac or "theological reduction" in lower_prac:
            cat = "worksheet"
        elif "reflect" in lower_prac or "encyclopedia" in lower_prac:
            cat = "reflection"
        vowel = detect_vowel_sound(prac_md)
        if vowel:
            cat = "vowel_intonation"
        practices.append(
            ParsedPractice(
                title=f"{base_num}: Practical Application",
                category=cat,
                source_section="practical_app",
                instructions_md=prac_md,
                vowel_sound=vowel,
                suggested_minutes=15 if cat in ("meditation", "visualization") else 10,
            )
        )

    # Interactive Lab tagging for Degree 1 Nos. 2 & 3
    interactive_lab_slug: Optional[str] = None
    if classification.degree_slug == "degree-1":
        if re.search(r"No\.?\s*2\b", base_num, re.I):
            interactive_lab_slug = "wave-vibration"
        elif re.search(r"No\.?\s*3\b", base_num, re.I):
            interactive_lab_slug = "cosmic-keyboard"

    if interactive_lab_slug:
        for pr in practices:
            pr.interactive_lab_slug = interactive_lab_slug

    # Derive crisp lesson title
    if teaching_headings:
        # Take up to first 2 unique thematic headings
        uniq = list(dict.fromkeys(teaching_headings))
        lesson_title = f"{base_num}: {' & '.join(uniq[:2])}"
    elif classification.archetype == "initiation":
        lesson_title = f"{deg_def.title} Initiation"
    elif classification.archetype == "manifesto":
        lesson_title = base_num
    elif classification.archetype == "fragment":
        lesson_title = f"Wisdom of the Masters — {base_num}"
    else:
        lesson_title = base_num

    # Fallback: if a short PDF (like PeaceCard, Oath, or Exercise table) had zero blocks extracted,
    # grab clean raw page text so zero lessons are ever empty.
    if not blocks:
        fallback_pages: list[str] = []
        for pno in range(start_page, end_page + 1):
            t = clean_text(doc[pno].get_text("text"))
            if t and "consecrated to truth" not in t.lower():
                fallback_pages.append(t)
        fallback_txt = "\n\n".join(fallback_pages).strip()
        if fallback_txt:
            blocks.append(
                ParsedBlock(
                    part="teaching",
                    block_type="paragraph",
                    heading_text=lesson_title,
                    content_md=fallback_txt,
                    order_index=0,
                )
            )
            all_plain_text_parts.append(fallback_txt)

    return ParsedLesson(
        id=lesson_id,
        slug=lesson_slug,
        degree_slug=classification.degree_slug,
        source_file_id=source_file.id,
        gdrive_file_id=source_file.gdrive_file_id,
        archetype=classification.archetype if not split_label else "monograph",
        number_label=base_num,
        title=lesson_title,
        subtitle=deg_def.title,
        greeting=greeting,
        signoff=signoff,
        emblem_note="\n\n".join(emblem_notes) if emblem_notes else None,
        order_index=lesson_order_index,
        page_start=start_page + 1,
        page_end=end_page + 1,
        interactive_lab_slug=interactive_lab_slug,
        blocks=blocks,
        concurrences=concurrences,
        practices=practices,
        summary_cards=summary_cards,
    )


def parse_pdf_file(entry: dict, root_dir: Path, base_order_index: int) -> tuple[ParsedSourceFile, list[ParsedLesson]]:
    local_path = root_dir / entry["local_path"]
    filename = entry["filename"]
    cls = classify_filename(filename)

    doc = fitz.open(local_path)
    try:
        catalog_code, copyright_year, _cover_title = extract_cover_metadata(doc, filename)
        emblem_path = extract_cover_emblem(doc, cls.degree_slug) if cls.archetype in ("monograph_bundle", "initiation", "mandamus") else None

        src = ParsedSourceFile(
            id=f"src-{slugify(filename.replace('.pdf', ''))}",
            gdrive_file_id=entry["gdrive_file_id"],
            filename=filename,
            folder_source=entry["folder_source"],
            revision_date=cls.revision_date,
            catalog_code=catalog_code,
            copyright_year=copyright_year,
            page_count=doc.page_count,
            archetype=cls.archetype,
            parse_status="ok",
        )

        # Skip raw Initiation Report blanks as standalone clutter if we prefer, OR keep as light reference
        # We keep every file represented 1-to-1 so 100% of 161+ PDFs are navigable & searchable!
        ranges = detect_monograph_splits(doc)
        lessons: list[ParsedLesson] = []
        for idx, (sp, ep, label) in enumerate(ranges):
            lesson = parse_single_lesson_range(
                doc=doc,
                source_file=src,
                classification=cls,
                start_page=sp,
                end_page=ep,
                split_label=label,
                lesson_order_index=cls.sort_key + idx,
                emblem_path=emblem_path,
            )
            lessons.append(lesson)

        return src, lessons
    finally:
        doc.close()
