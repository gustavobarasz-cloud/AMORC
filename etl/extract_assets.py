"""Extract degree cover emblems and in-text diagrams/floorplans/maps as optimized WebP images."""

from __future__ import annotations

from pathlib import Path
from typing import Optional

import fitz  # PyMuPDF
from PIL import Image

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_ASSETS_DIR = ROOT_DIR / "public" / "assets"
EMBLEMS_DIR = PUBLIC_ASSETS_DIR / "emblems"
DIAGRAMS_DIR = PUBLIC_ASSETS_DIR / "diagrams"


def ensure_asset_dirs() -> None:
    EMBLEMS_DIR.mkdir(parents=True, exist_ok=True)
    DIAGRAMS_DIR.mkdir(parents=True, exist_ok=True)


def render_pixmap_to_webp(
    pix: fitz.Pixmap,
    out_path: Path,
    rotate_deg: int = 0,
    max_width: int = 1200,
    quality: int = 82,
) -> str:
    """Convert PyMuPDF Pixmap to WebP, optionally rotating and resizing."""
    mode = "RGBA" if pix.alpha else "RGB"
    img = Image.frombytes(mode, (pix.width, pix.height), pix.samples)
    if mode == "RGBA":
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg

    if rotate_deg:
        img = img.rotate(rotate_deg, expand=True)

    if img.width > max_width:
        ratio = max_width / float(img.width)
        new_h = int(img.height * ratio)
        img = img.resize((max_width, new_h), Image.Resampling.LANCZOS)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, format="WEBP", quality=quality, method=6)
    return "/" + str(out_path.relative_to(ROOT_DIR / "public")).replace("\\", "/")


def extract_cover_emblem(doc: fitz.Document, degree_slug: str) -> Optional[str]:
    """Extract the central emblem / portal artwork from page 1 of a degree PDF."""
    ensure_asset_dirs()
    out_path = EMBLEMS_DIR / f"{degree_slug}.webp"
    if out_path.exists():
        return f"/assets/emblems/{degree_slug}.webp"

    if doc.page_count < 1:
        return None
    page = doc[0]
    rect = page.rect
    # Crop central emblem region or full portal cover at clean thumbnail resolution
    # Full portal cover looks majestic as a card emblem at 560px width
    mat = fitz.Matrix(1.6, 1.6)
    pix = page.get_pixmap(matrix=mat, alpha=False)
    return render_pixmap_to_webp(pix, out_path, max_width=560, quality=80)


def page_has_diagram_or_map(page: fitz.Page, text_len: int) -> tuple[bool, int]:
    """
    Heuristic to detect if a page contains a meaningful diagram, floorplan, chart, or map:
    - Returns (should_extract, rotate_degrees_ccw)
    """
    drawings = page.get_drawings()
    images = page.get_images(full=True)
    text = page.get_text("text")
    lower = text.lower()

    # Ignore blank pages, cover/back pages, or pure NOTES pages
    if "consecrated to truth" in lower or "not subject to sale" in lower:
        return False, 0
    if text.strip() in {"NOTES", ""}:
        return False, 0

    # Initiation floorplan pages (EAST / WEST / NORTH / SOUTH / Sanctum Altar)
    if all(w in text for w in ("EAST", "WEST", "NORTH", "SOUTH")):
        return True, 0

    # Sideways / rotated chart detection (e.g., Cosmic Keyboard on Degree 1 pp 24-25)
    # Check text blocks with vertical writing direction in dict
    d = page.get_text("dict")
    vertical_spans = 0
    total_spans = 0
    for block in d.get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            total_spans += 1
            dx, dy = line.get("dir", (1, 0))
            if abs(dy) > 0.7:  # rotated 90 or 270 deg
                vertical_spans += 1

    if total_spans > 0 and vertical_spans / max(1, total_spans) > 0.45:
        # Rotate 90 degrees clockwise (PIL rotate(-90)) or 270 CCW to make upright
        return True, -90

    # Pages with large raster images (excluding tiny running corner logos)
    rect = page.rect
    page_area = rect.width * rect.height
    for img_info in images:
        xref = img_info[0]
        rects = page.get_image_rects(xref)
        for r in rects:
            if (r.width * r.height) / page_area > 0.14:
                return True, 0

    # Vector diagrams: substantial vector drawings on a page with relatively low text or explicit diagram mention
    non_header_drawings = [
        dr for dr in drawings if dr.get("rect") and dr["rect"].width > 90 and dr["rect"].height > 60
    ]
    if len(non_header_drawings) >= 3 and (text_len < 1300 or "diagram" in lower or "arrows on the map" in lower):
        return True, 0

    return False, 0


def extract_page_diagram(
    page: fitz.Page,
    lesson_slug: str,
    page_num_1based: int,
    rotate_deg: int = 0,
) -> str:
    """Render a diagram page (cropped inside running header/footer) as WebP."""
    ensure_asset_dirs()
    out_path = DIAGRAMS_DIR / f"{lesson_slug}-p{page_num_1based}.webp"
    if out_path.exists():
        return f"/assets/diagrams/{lesson_slug}-p{page_num_1based}.webp"

    rect = page.rect
    # Crop out the top running header (top 11%) and bottom page number (bottom 7%)
    clip = fitz.Rect(
        rect.x0 + rect.width * 0.04,
        rect.y0 + rect.height * 0.10,
        rect.x1 - rect.width * 0.04,
        rect.y1 - rect.height * 0.07,
    )
    mat = fitz.Matrix(2.0, 2.0)
    pix = page.get_pixmap(matrix=mat, clip=clip, alpha=False)
    return render_pixmap_to_webp(pix, out_path, rotate_deg=rotate_deg, max_width=1200, quality=82)
