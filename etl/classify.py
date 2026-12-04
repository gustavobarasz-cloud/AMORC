"""Deterministic classification & metadata for AMORC PDFs, sections, and degrees."""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Optional


@dataclass(frozen=True)
class SectionDef:
    id: str
    slug: str
    name: str
    description: str
    order_index: int
    accent_color: str


@dataclass(frozen=True)
class DegreeDef:
    id: str
    slug: str
    section_id: str
    order_index: int
    title: str
    traditional_title: Optional[str]
    motto: Optional[str]
    summary: str
    accent_color: str


SECTIONS: list[SectionDef] = [
    SectionDef(
        id="sec-postulant",
        slug="postulant",
        name="Postulant Section",
        description="The preliminary Mandami, Liber 777 & 888, Daily Meditation, and preparation for crossing the Great Portal.",
        order_index=1,
        accent_color="#B8860B",
    ),
    SectionDef(
        id="sec-neophyte",
        slug="neophyte",
        name="Neophyte Section",
        description="The three allegorical rooms of the Antechamber — First, Second, and Third Atrium Degrees — laying the foundation of Rosicrucian science and mysticism.",
        order_index=2,
        accent_color="#0F766E",
    ),
    SectionDef(
        id="sec-initiate",
        slug="initiate",
        name="Initiate Section",
        description="The Nine Temple Degrees exploring Matter, Consciousness, Life Force, Ontology, Traditional Philosophy, Health, Psychic Development, Immortality, and Mastership.",
        order_index=3,
        accent_color="#1D4ED8",
    ),
    SectionDef(
        id="sec-illuminati",
        slug="illuminati",
        name="Illuminati Section",
        description="The Tenth Temple Degree and Psychic Awakening monographs examining comparative mystical traditions, higher attunement, and Spiritual Illumination.",
        order_index=4,
        accent_color="#4338CA",
    ),
]

DEGREES: list[DegreeDef] = [
    DegreeDef(
        id="deg-mandami",
        slug="mandami",
        section_id="sec-postulant",
        order_index=0,
        title="Postulant & Mandami",
        traditional_title="Postulant",
        motto="Toward the Light of the Rose Cross",
        summary="Preparatory teachings, Sanctum consecration, Liber 777 (Celestial Sanctum), Liber 888, Council of Solace, and the New Member Manual.",
        accent_color="#B8860B",
    ),
    DegreeDef(
        id="deg-atrium-1",
        slug="atrium-1",
        section_id="sec-neophyte",
        order_index=1,
        title="First Atrium",
        traditional_title="Neophyte — First Atrium",
        motto="Know thyself, and thou shalt know the universe and the gods.",
        summary="Laws inherent to matter, Spirit vibrations, objective perception, concentration, candle gazing, visualization, and the Law of the Triangle.",
        accent_color="#0F766E",
    ),
    DegreeDef(
        id="deg-atrium-2",
        slug="atrium-2",
        section_id="sec-neophyte",
        order_index=2,
        title="Second Atrium",
        traditional_title="Neophyte — Second Atrium",
        motto="Know thyself, and thou shalt know the universe and the gods.",
        summary="Polarity, duality, subtle forces, mental creation, and deeper inner perception within the second chamber of the Antechamber.",
        accent_color="#0D9488",
    ),
    DegreeDef(
        id="deg-atrium-3",
        slug="atrium-3",
        section_id="sec-neophyte",
        order_index=3,
        title="Third Atrium",
        traditional_title="Neophyte — Third Atrium",
        motto="Know thyself, and thou shalt know the universe and the gods.",
        summary="Synthesis of the Neophyte teachings, inner harmonization, and preparation to cross the Threshold into the Initiate Section.",
        accent_color="#059669",
    ),
    DegreeDef(
        id="deg-1",
        slug="degree-1",
        section_id="sec-initiate",
        order_index=4,
        title="First Temple Degree",
        traditional_title="First Degree Initiate",
        motto="Peace Profound — The Urs",
        summary="Deep scientific and mystical study of matter, Spirit vibrations, the Cosmic Keyboard, atomic structure, polarity, and Rosicrucian Manifesto 1.",
        accent_color="#1D4ED8",
    ),
    DegreeDef(
        id="deg-2",
        slug="degree-2",
        section_id="sec-initiate",
        order_index=5,
        title="Second Temple Degree",
        traditional_title="Theoricus",
        motto="Light, Life, and Love",
        summary="The mysteries of consciousness, thought, objective and subjective mind faculties, perception, and Manifesto 2.",
        accent_color="#7E22CE",
    ),
    DegreeDef(
        id="deg-3",
        slug="degree-3",
        section_id="sec-initiate",
        order_index=6,
        title="Third Temple Degree",
        traditional_title="Third Degree Initiate",
        motto="Vital Life Force & Nature",
        summary="The Vital Life Force, cellular consciousness, evolution of life kingdoms, reincarnation fundamentals, and Manifesto 3.",
        accent_color="#047857",
    ),
    DegreeDef(
        id="deg-4",
        slug="degree-4",
        section_id="sec-initiate",
        order_index=7,
        title="Fourth Temple Degree",
        traditional_title="Fourth Degree Initiate",
        motto="Ontology & First Principles",
        summary="Rosicrucian Ontology, Nous, the nature of Being, creative laws of manifestation, and Manifesto 4.",
        accent_color="#B45309",
    ),
    DegreeDef(
        id="deg-5",
        slug="degree-5",
        section_id="sec-initiate",
        order_index=8,
        title="Fifth Temple Degree",
        traditional_title="Fifth Degree Initiate",
        motto="Great Philosophers of Antiquity",
        summary="History and mystical essence of classical Greek philosophy — Thales, Pythagoras, Heraclitus, Socrates, Plato, Aristotle — and Manifesto 5.",
        accent_color="#9F1239",
    ),
    DegreeDef(
        id="deg-6",
        slug="degree-6",
        section_id="sec-initiate",
        order_index=9,
        title="Sixth Temple Degree",
        traditional_title="Sixth Degree Initiate",
        motto="Therapeutics & Rosicrucian Healing",
        summary="Autonomic nervous system, psychic centers, Rosicrucian healing principles, vitality, and Manifestos 6–7.",
        accent_color="#0E7490",
    ),
    DegreeDef(
        id="deg-7",
        slug="degree-7",
        section_id="sec-initiate",
        order_index=10,
        title="Seventh Temple Degree",
        traditional_title="Seventh Degree Initiate",
        motto="The Psychic Body & Aura",
        summary="The psychic body, human aura, vowel intonations, psychic projection, and Manifestos 8–9.",
        accent_color="#6D28D9",
    ),
    DegreeDef(
        id="deg-8",
        slug="degree-8",
        section_id="sec-initiate",
        order_index=11,
        title="Eighth Temple Degree",
        traditional_title="Eighth Degree Initiate",
        motto="The Soul & Immortality",
        summary="The nature of the Soul, transition, reincarnation, karma, Cosmic Justice, and Manifestos 10–12.",
        accent_color="#92400E",
    ),
    DegreeDef(
        id="deg-9",
        slug="degree-9",
        section_id="sec-initiate",
        order_index=12,
        title="Ninth Temple Degree",
        traditional_title="Veiled Prophet",
        motto="Wisdom of the Masters & Alchemy",
        summary="Spiritual alchemy, Cosmic Mastership, subtle psychic laws, 12 Wisdom of the Masters Fragments, and Manifestos 13–17.",
        accent_color="#1E3A8A",
    ),
    DegreeDef(
        id="deg-10",
        slug="degree-10",
        section_id="sec-illuminati",
        order_index=13,
        title="Tenth Temple Degree",
        traditional_title="Illuminatus",
        motto="Comparative Traditions & Illumination",
        summary="Comparative study of great world traditions (Judaism, Christianity, Islam, Buddhism, Hinduism, Taoism), Akhnaton, and Psychic Awakening monographs.",
        accent_color="#4338CA",
    ),
]

DEGREE_MAP = {d.slug: d for d in DEGREES}

# Map Manifesto number (1..17) to its Temple Degree slug
MANIFESTO_DEGREE_MAP = {
    1: "degree-1",
    2: "degree-2",
    3: "degree-3",
    4: "degree-4",
    5: "degree-5",
    6: "degree-6",
    7: "degree-6",
    8: "degree-7",
    9: "degree-7",
    10: "degree-8",
    11: "degree-8",
    12: "degree-8",
    13: "degree-9",
    14: "degree-9",
    15: "degree-9",
    16: "degree-9",
    17: "degree-9",
}


@dataclass
class FileClassification:
    degree_slug: str
    archetype: str
    sort_key: int
    revision_date: Optional[str]


def classify_filename(filename: str) -> FileClassification:
    lower = filename.lower()
    # Extract trailing date like _030223 or _120219_copy
    rev_match = re.search(r"_(\d{4,6})(?:_copy)?\.pdf$", lower)
    revision_date = rev_match.group(1) if rev_match else None

    # Extract leading 3-digit sequence number if present
    seq_match = re.match(r"^(\d{3})", lower)
    seq_num = int(seq_match.group(1)) if seq_match else 900

    # Manifestos 1..17
    man_match = re.search(r"manifesto_(\d+)", lower)
    if man_match:
        num = int(man_match.group(1))
        return FileClassification(
            degree_slug=MANIFESTO_DEGREE_MAP.get(num, "degree-9"),
            archetype="manifesto",
            sort_key=seq_num * 100 + num,
            revision_date=revision_date,
        )

    # Wisdom of the Masters Fragments 1..12
    frag_match = re.search(r"fragment_(\d+)", lower)
    if frag_match:
        num = int(frag_match.group(1))
        return FileClassification(
            degree_slug="degree-9",
            archetype="fragment",
            sort_key=seq_num * 100 + num,
            revision_date=revision_date,
        )

    # Initiation Reports
    if "initiation_report_" in lower:
        word_to_deg = {
            "second": "degree-2",
            "third": "degree-3",
            "fourth": "degree-4",
            "fifth": "degree-5",
            "sixth": "degree-6",
            "seventh": "degree-7",
            "eighth": "degree-8",
            "ninth": "degree-9",
            "tenth": "degree-10",
        }
        deg = "degree-1"
        for k, v in word_to_deg.items():
            if k in lower:
                deg = v
                break
        return FileClassification(deg, "initiation_report", 95000 + DEGREES.index(DEGREE_MAP[deg]), revision_date)

    # Atrium 1, 2, 3
    atr_match = re.search(r"atrium_([123])", lower)
    if atr_match:
        atr_num = atr_match.group(1)
        deg = f"atrium-{atr_num}"
        if "init" in lower:
            arch = "initiation"
        elif "exercise" in lower:
            arch = "exercise_index"
        elif "video" in lower or "transcript" in lower:
            arch = "transcript"
        else:
            arch = "monograph_bundle"
        return FileClassification(deg, arch, seq_num * 100, revision_date)

    # Analytical Series 1..3
    ana_match = re.search(r"analytical_(?:series_no_)?([123])", lower)
    if ana_match:
        deg = f"atrium-{ana_match.group(1)}"
        return FileClassification(deg, "analytical_series", seq_num * 100 + 50, revision_date)

    # Temple Degrees 1..10
    deg_match = re.search(r"(?:degree|deg)_(\d+)", lower)
    if deg_match:
        d_num = int(deg_match.group(1))
        deg = f"degree-{d_num}"
        if "initiation" in lower:
            arch = "initiation"
        elif "threshold" in lower or "preliminary" in lower:
            arch = "guide"
        elif "psychic_awak" in lower or "psy_awak" in lower or "psyc_awak" in lower:
            arch = "psychic_awakening"
        else:
            arch = "monograph_bundle"
        return FileClassification(deg, arch, seq_num * 100, revision_date)

    # Video transcripts for Degree 1 or Mandamus
    if "transcript" in lower:
        if "mandamus" in lower:
            return FileClassification("mandami", "transcript", 50, revision_date)
        if "1_temple_degree" in lower:
            return FileClassification("degree-1", "transcript", 2450, revision_date)

    # Oaths & special Temple scrolls
    if "oath" in lower or "postulant_s_plea" in lower:
        if "9th" in lower:
            return FileClassification("degree-9", "ritual_oath", 92000, revision_date)
        if "illuminati" in lower or "t-10" in lower:
            return FileClassification("degree-10", "ritual_oath", 93000, revision_date)
        if "c-10" in lower or "healer" in lower:
            return FileClassification("degree-6", "ritual_oath", 91000, revision_date)
        return FileClassification("degree-1", "ritual_oath", 90000, revision_date)

    if "peacecard" in lower:
        return FileClassification("degree-10", "guide", 94000, revision_date)

    if "affil_bodies" in lower or "consecration" in lower or "new_year" in lower:
        return FileClassification("degree-1", "guide", seq_num * 100, revision_date)

    # Postulant / Mandami / Intro files
    if any(
        tok in lower
        for tok in (
            "mandam",
            "liber_",
            "council_of_solace",
            "daily_meditation",
            "neophyte_guide",
            "rosicrucian_chant",
            "k-10",
            "letter_-",
            "new_member_manual",
            "you_are_invited",
        )
    ):
        if "mandami_-_exercises" in lower:
            return FileClassification("mandami", "exercise_index", 550, revision_date)
        if "mandam" in lower:
            return FileClassification("mandami", "mandamus", seq_num * 100, revision_date)
        if "chant" in lower:
            return FileClassification("atrium-1", "guide", 750, revision_date)
        return FileClassification("mandami", "guide", seq_num * 100, revision_date)

    # Fallback
    return FileClassification("mandami", "guide", 99000, revision_date)
