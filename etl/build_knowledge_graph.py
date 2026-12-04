"""Build the Rosicrucian Knowledge Graph: canonical glossary concepts and cross-degree edges."""

from __future__ import annotations

import re
from dataclasses import dataclass


@dataclass(frozen=True)
class ConceptDef:
    slug: str
    term: str
    aliases: list[str]
    category: str
    short_definition: str
    evolution_summary: str


CONCEPTS: list[ConceptDef] = [
    ConceptDef(
        slug="spirit",
        term="Spirit",
        aliases=["spirit energy", "spirit vibrations", "vibrations of spirit"],
        category="Metaphysics",
        short_definition="In AMORC terminology, the universal, indestructible vibratory energy that gives rise to all forms of matter (not a theological soul).",
        evolution_summary="Introduced in Atrium 1 as the unifying essence behind cohesion, adhesion, attraction, and repulsion; expanded in Degree 1 via the Cosmic Keyboard and atomic theory.",
    ),
    ConceptDef(
        slug="soul",
        term="Soul",
        aliases=["human soul", "soul-personality", "soul personality"],
        category="Metaphysics",
        short_definition="The divine, eternal, predominantly positive spiritual essence animating living beings, distinct from Spirit (material energy).",
        evolution_summary="Distinguished from Spirit in Atrium 1; deeply explored across Degrees 3, 7, 8, and 9 in relation to personality, reincarnation, and Cosmic Consciousness.",
    ),
    ConceptDef(
        slug="vital-life-force",
        term="Vital Life Force",
        aliases=["vital force", "life force", "positive vital life force"],
        category="Metaphysics",
        short_definition="The cosmic energy supporting biological life and linking the Soul to the physical body during earthly incarnation.",
        evolution_summary="Previewed in Atrium 1; forms the central study of Degree 3 (biological & cellular life) and Degree 6 (Rosicrucian therapeutics & healing).",
    ),
    ConceptDef(
        slug="cosmic-consciousness",
        term="Cosmic Consciousness",
        aliases=["cosmic mind", "universal intelligence", "divine intelligence", "universal consciousness"],
        category="Consciousness",
        short_definition="The Supreme, Omnipresent Intelligence permeating the universe, with which human consciousness can attune.",
        evolution_summary="Threaded through every degree from Neophyte visualizations to Degree 9 Mastership and Degree 10 mystical communion.",
    ),
    ConceptDef(
        slug="vibrations",
        term="Law of Vibrations",
        aliases=["vibratory", "vibratory frequency", "vibrations", "vibration"],
        category="Cosmology",
        short_definition="The principle that all matter and consciousness exist as vibratory waves differing in frequency, wavelength, and amplitude.",
        evolution_summary="Introduced physically in Atrium 1, formalized mathematically and through the Cosmic Keyboard in Degree 1, and applied psychically in Degrees 7–10.",
    ),
    ConceptDef(
        slug="cosmic-keyboard",
        term="Cosmic Keyboard",
        aliases=["keyboards of spirit", "cosmic keyboard of the spirit"],
        category="Cosmology",
        short_definition="The continuous scale of vibratory octaves descending from pure Spirit Energy through cosmic rays, light, sound, and matter.",
        evolution_summary="Formally charted in Degree 1 No. 3 and referenced throughout higher degrees for color, sound, and psychic attunement.",
    ),
    ConceptDef(
        slug="law-of-the-triangle",
        term="Law of the Triangle",
        aliases=["triangle", "trinity of lights", "duality"],
        category="Metaphysics",
        short_definition="Two opposing or complementary polarities (positive and negative) unite to produce a third, perfected manifestation.",
        evolution_summary="Studied in Atrium 1 No. 14 and Analytical Series 1; symbolized geometrically in Degree 2 Initiation (Light, Life, Love) and Degree 4 Ontology.",
    ),
    ConceptDef(
        slug="polarity",
        term="Polarity",
        aliases=["positive polarity", "negative polarity", "dual polarity"],
        category="Cosmology",
        short_definition="The complementary positive and negative currents governing matter, energy, and life — neither moral 'good' nor 'evil', but functional balance.",
        evolution_summary="Established in Atrium 1 & 2, measured via Pythagorean theosophical reduction in Degree 1, and applied to healing in Degree 6.",
    ),
    ConceptDef(
        slug="egregore",
        term="Égrégore",
        aliases=["égregore", "rosicrucian egregore", "rosicrucian égrégore"],
        category="Tradition",
        short_definition="The collective psychic and spiritual reservoir nourished by the sincere thoughts, meditations, and ideals of all Rosicrucians.",
        evolution_summary="Introduced in Atrium 1 No. 1 during sanctum consecration and invoked in Degree initiations and Council of Solace work.",
    ),
    ConceptDef(
        slug="sanctum",
        term="Sanctum",
        aliases=["celestial sanctum", "home sanctum", "sanctum period"],
        category="Practice",
        short_definition="The quiet physical space consecrated for weekly monograph study, ritual, and meditation — and its inner counterpart, the Celestial Sanctum.",
        evolution_summary="Established in Liber 777 & Mandami, ritually consecrated in the Initiate Threshold, and used for every Degree initiation.",
    ),
    ConceptDef(
        slug="meditation",
        term="Meditation",
        aliases=["meditate", "contemplation", "contemplate"],
        category="Practice",
        short_definition="Receptive inner stillness following concentration, allowing intuition and Cosmic inspiration to enter consciousness.",
        evolution_summary="Trained progressively from Atrium 1 exercises to advanced contemplative communion in Degrees 7–10.",
    ),
    ConceptDef(
        slug="concentration",
        term="Concentration",
        aliases=["concentrate", "focusing consciousness"],
        category="Practice",
        short_definition="Directing objective awareness steadily onto a single point, object, or idea without distraction.",
        evolution_summary="Core foundational skill in Atrium 1 (Monographs 6–9) supporting all later visualization and psychic exercises.",
    ),
    ConceptDef(
        slug="visualization",
        term="Visualization",
        aliases=["mental image", "creative visualization", "visualizing"],
        category="Practice",
        short_definition="Forming clear, vivid, lifelike mental images as a bridge between thought and manifestation.",
        evolution_summary="Practiced systematically in Atrium 1 (Monographs 10–12) and applied in healing, telepathy, and alchemy.",
    ),
    ConceptDef(
        slug="telepathy",
        term="Telepathy",
        aliases=["mental projection", "psychic projection"],
        category="Consciousness",
        short_definition="Direct transmission and reception of mental impressions or images from mind to mind beyond physical senses.",
        evolution_summary="Experimented with in Atrium 1 No. 12 and analyzed structurally in Degrees 2, 7, and 9.",
    ),
    ConceptDef(
        slug="objective-consciousness",
        term="Objective Consciousness",
        aliases=["objective faculties", "five objective senses"],
        category="Consciousness",
        short_definition="Waking outer awareness operating through the five physical senses and cerebral interpretation.",
        evolution_summary="Contrasted with subjective and subconscious faculties in Atrium 1 & Analytical Series 1, then mapped in Degree 2.",
    ),
    ConceptDef(
        slug="subconscious",
        term="Subconscious Mind",
        aliases=["subjective consciousness", "subjective faculties", "inner self"],
        category="Consciousness",
        short_definition="The deeper layers of consciousness governing memory, autonomic bodily functions, intuition, and inner perception.",
        evolution_summary="Studied in Atrium Analytical Series, Degree 2 (psychology of consciousness), and Degree 6 (autonomic nervous system).",
    ),
    ConceptDef(
        slug="intuition",
        term="Intuition & Illumination",
        aliases=["intuition", "cosmic illumination", "illumination"],
        category="Consciousness",
        short_definition="Direct inner knowing transmitted from higher planes of consciousness without step-by-step objective reasoning.",
        evolution_summary="Highlighted as the engine of both scientific discovery and mystical realization (Degree 1 No. 1 through Degree 10).",
    ),
    ConceptDef(
        slug="aura",
        term="Human Aura",
        aliases=["aura", "auric field"],
        category="Consciousness",
        short_definition="The subtle electromagnetic and psychic radiation emanating from living organisms and reflecting physical, mental, and spiritual states.",
        evolution_summary="Introduced via candle-aura gazing in Atrium 1 No. 8 and studied comprehensively in Degree 7.",
    ),
    ConceptDef(
        slug="psychic-centers",
        term="Psychic Centers",
        aliases=["psychic center", "solar plexus", "pineal", "pituitary"],
        category="Consciousness",
        short_definition="Subtle focal points in the human organism harmonizing the nervous system, endocrine glands, and psychic awareness.",
        evolution_summary="Explored anatomically and mystically across Degrees 6, 7, and 10.",
    ),
    ConceptDef(
        slug="vowel-intonation",
        term="Vowel Intonations",
        aliases=["vowel sound", "intoning", "intonation", "ma-tha-om", "rosicrucian chant"],
        category="Practice",
        short_definition="Vocalized sacred vowel combinations used to stimulate psychic centers and attune consciousness via acoustic resonance.",
        evolution_summary="Introduced with the Rosicrucian Chant in Atrium 1 and refined across Degrees 7–10 (e.g., MA-THA-OM in Degree 10 No. 3).",
    ),
    ConceptDef(
        slug="healing",
        term="Rosicrucian Healing",
        aliases=["therapeutics", "metaphysical healing", "absent healing", "council of solace"],
        category="Practice",
        short_definition="Harmonizing physical and psychic imbalances by channeling Vital Life Force and Cosmic harmony.",
        evolution_summary="Practiced daily via the Council of Solace (Postulant) and studied in depth throughout Degree 6.",
    ),
    ConceptDef(
        slug="alchemy",
        term="Spiritual Alchemy",
        aliases=["alchemy", "transmutation", "alchemists"],
        category="Metaphysics",
        short_definition="The inner transmutation of consciousness and character — from base ignorance to illuminated wisdom — symbolized by metallic transmutation.",
        evolution_summary="Named in Atrium 1 No. 1 and Degree 1 No. 1, culminating in the philosophical alchemy of Degrees 8 and 9.",
    ),
    ConceptDef(
        slug="reincarnation",
        term="Reincarnation & Transition",
        aliases=["reincarnation", "transition", "past lives"],
        category="Metaphysics",
        short_definition="The cyclic journey of the Soul-personality through successive earthly incarnations toward perfection; death is termed 'transition'.",
        evolution_summary="Referenced across Degrees 3 and 7 and systematically presented in Degree 8.",
    ),
    ConceptDef(
        slug="karma",
        term="Law of Karma",
        aliases=["karma", "cosmic justice", "compensation"],
        category="Metaphysics",
        short_definition="The impartial Cosmic Law of Cause and Effect governing moral responsibility and spiritual evolution.",
        evolution_summary="Developed across Atrium ethics, Degree 5 philosophy, and Degree 8 studies of the Soul.",
    ),
    ConceptDef(
        slug="initiation",
        term="Initiation",
        aliases=["initiate", "threshold", "symbolic temple"],
        category="Tradition",
        short_definition="A sacred inner and ceremonial transition harmonizing the emotional, intellectual, and spiritual faculties with a new plane of study.",
        evolution_summary="Experienced before each Atrium and Temple Degree (Degrees 1 through 10), each introducing a specific floorplan and posture.",
    ),
    ConceptDef(
        slug="pythagoras",
        term="Pythagoras & Science of Numbers",
        aliases=["pythagoras", "theosophical reduction", "divine geometry"],
        category="History",
        short_definition="Sixth-century BCE Greek mystic-mathematician initiated in Egypt who unified number, geometry, music, and cosmic law.",
        evolution_summary="Featured in Degree 1 No. 3 (numbers & polarity), Degree 2 Initiation (*Story of Light*), and Degree 5.",
    ),
    ConceptDef(
        slug="akhnaton",
        term="Akhnaton & Egyptian Mystery Schools",
        aliases=["akhnaton", "amenhotep", "egyptian mystery", "heliopolis", "maat"],
        category="History",
        short_definition="Traditional spiritual cradle of the Rosicrucian lineage, where Pharaoh Akhnaton proclaimed sole-Deity light worship at Akhetaton.",
        evolution_summary="Referenced in Degree 1, Degree 5, Fragments, and examined closely in Degree 10 alongside Moses and the Hymn to Aton.",
    ),
    ConceptDef(
        slug="atlantis",
        term="Atlantis & Ancient Wisdom",
        aliases=["atlantis", "atlantean", "tradition of traditions"],
        category="History",
        short_definition="Legendary primordial civilization cited in Rosicrucian tradition as an early custodian of mystical science before its dispersal to Egypt and Mesopotamia.",
        evolution_summary="Narrated in *Wisdom of the Masters* Fragment No. 1 and related historical studies.",
    ),
    ConceptDef(
        slug="sophia",
        term="Sophia (Divine Wisdom)",
        aliases=["sophia", "wisdom of the masters"],
        category="Tradition",
        short_definition="The personification of transcendent Wisdom protecting Earth and guiding seekers on the path of Knowledge.",
        evolution_summary="Symbolized on the cover of the Ninth Degree *Wisdom of the Masters* Fragments.",
    ),
]


def extract_lesson_concepts(lesson_id: str, full_text: str) -> list[dict]:
    """Match curated Rosicrucian concepts against a lesson's normalized text."""
    lower = full_text.lower()
    matches = []
    for c in CONCEPTS:
        patterns = [c.term.lower(), *c.aliases]
        total_hits = 0
        best_pos = -1
        for pat in patterns:
            # Word-boundary-ish match
            for m in re.finditer(r"(?<!\w)" + re.escape(pat) + r"(?!\w)", lower):
                total_hits += 1
                if best_pos == -1:
                    best_pos = m.start()
        if total_hits > 0:
            # Extract clean ~180 char excerpt around first hit
            start = max(0, best_pos - 60)
            end = min(len(full_text), best_pos + 140)
            snippet = full_text[start:end].replace("\n", " ").strip()
            snippet = re.sub(r"\s+", " ", snippet)
            if start > 0:
                snippet = "…" + snippet
            if end < len(full_text):
                snippet = snippet + "…"
            matches.append(
                {
                    "id": f"lc-{lesson_id}-{c.slug}",
                    "lesson_id": lesson_id,
                    "concept_id": f"con-{c.slug}",
                    "mention_count": total_hits,
                    "is_primary": total_hits >= 3,
                    "excerpt": snippet,
                }
            )
    return matches
