/**
 * The Sanctum art registry: the single source of truth for every plate in the app.
 *
 * Each plate records where it came from, who "painted" it (one of the four hands),
 * where it is used, how it is printed onto the page, and where its living overlay
 * (flame, ray, glint) sits. The Atelier page (/atelier) renders this file, so adding
 * or changing a plate here updates both the app and the tracking board.
 *
 * Status ladder: planned → draft → approved → live.
 */

export type Hand = "engraver" | "illuminator" | "geometer" | "wonder-maker";
export type PlateSource = "historical" | "gemini";
export type PlateRole = "hero" | "border" | "figure" | "ornament" | "initial" | "texture";
export type PlateStatus = "planned" | "draft" | "approved" | "live";

export interface Plate {
  id: string;
  title: string;
  /** Path under /public. Absent for planned plates. */
  file?: string;
  width?: number;
  height?: number;
  source: PlateSource;
  hand: Hand;
  /** For historical plates: the work, maker and year. For Gemini plates: the plate number. */
  work: string;
  year?: string;
  collection?: string;
  rights?: string;
  role: PlateRole;
  /** multiply = ink printed onto the vellum (engravings); normal = opaque painting. */
  print: "multiply" | "normal";
  /** Where the descending gold ray and any live overlay land, as 0–1 of the image. */
  focal?: { x: number; y: number };
  usedIn: string[];
  status: PlateStatus;
  prompt?: string;
  notes?: string;
}

export const HANDS: Record<Hand, { name: string; tradition: string }> = {
  engraver: { name: "The Engraver", tradition: "Rosicrucian copperplate, de Bry workshop, 1609–1621" },
  illuminator: { name: "The Illuminator", tradition: "Splendor Solis and the gold-leaf miniature, 1580s–1590s" },
  geometer: { name: "The Geometer", tradition: "Number, the monochord and the sphere" },
  "wonder-maker": { name: "The Wonder-Maker", tradition: "Prague and Augsburg Mannerist marvels, 1567–1620" },
};

const ENGRAVER_HAND =
  "A seventeenth-century copperplate engraving in the manner of the de Bry workshop emblem books of the 1610s: sepia-black ink on warm cream laid paper, built entirely from fine parallel hatching and cross-hatching, crisp burin lines, deep perspective, generous blank paper around the subject. Bright morning light falls from the top centre; the mood is serene, triumphant and full of light. Monochrome ink only. No text, no lettering, no captions, no border, no signature. ";
const WONDER_HAND =
  "A German woodcut of the 1560s in the manner of the Augsburg perspective books made for intarsia workers: crisp black line on cream paper, strict linear perspective, fantastical geometric solids, stellated polyhedra, rings and strapwork arranged among classical ruins. Clean, airy, luminous and dreamlike; morning sun from the top centre. Monochrome ink only. No text, no border, no signature. ";

export const PLATES: Plate[] = [
  // ——— Painted in Gemini ———
  {
    id: "gemini-1-oratory",
    title: "The Oratory-Laboratory at Morning",
    file: "/art/gemini-plate-1-oratory.jpg",
    width: 947,
    height: 948,
    source: "gemini",
    hand: "engraver",
    work: "Plate I",
    role: "hero",
    print: "multiply",
    focal: { x: 0.496, y: 0.543 },
    usedIn: ["First Atrium chamber"],
    status: "live",
    notes: "Style anchor for every later Gemini plate. The live flame sits over the painted candle.",
  },
  {
    id: "gemini-5-greenery",
    title: "The Illuminator's Border",
    file: "/art/gemini-plate-5-greenery-border.jpg",
    width: 698,
    height: 869,
    source: "gemini",
    hand: "illuminator",
    work: "Plate V",
    role: "border",
    print: "normal",
    usedIn: ["Illuminator-led chambers", "Completion moments"],
    status: "live",
    notes: "Hoefnagel-style greenery: roses, carnations, columbines, lily of the valley, cherries, butterfly, dragonfly, beetle.",
  },
  {
    id: "gemini-6-loggia",
    title: "The Loggia of Practice",
    source: "gemini",
    hand: "wonder-maker",
    work: "Plate VI",
    role: "hero",
    print: "multiply",
    file: "/art/gemini-plate-6-loggia.jpg",
    width: 1181,
    height: 951,
    focal: { x: 0.5, y: 0.52 },
    usedIn: ["Practice sessions"],
    status: "live",
    prompt:
      WONDER_HAND +
      "Scene: inside a vast open loggia in strict one-point perspective. A chequered floor converges to a central vanishing point; slender columns and round arches line both sides; through the far arch, a sunlit sky. A few small geometric solids float in the air near the edges. The whole centre of the image, from floor to ceiling, is kept nearly empty and light. Lightly drawn, airy and low in contrast. Landscape 5:4.",
    notes: "Painted in Gemini; the empty centre carries the session timer.",
  },
  {
    id: "gemini-7-tenth-temple",
    title: "The Round Temple of One Light",
    source: "gemini",
    hand: "engraver",
    work: "Plate VII",
    role: "hero",
    print: "multiply",
    usedIn: ["Tenth Degree chamber"],
    status: "planned",
    prompt:
      ENGRAVER_HAND +
      "Scene: a round classical temple seen from inside, with five tall doorways spaced around its wall, each opening onto a different sunlit landscape. A single shaft of light falls from an oculus at the top centre of the dome to a small altar in the middle of the floor. The floor is a pattern of concentric rings. Square format.",
    notes: "Optional: Fludd's macrocosm already serves the Tenth Degree well.",
  },

  // ——— Historical: the Rosicrucian furore, 1615–1618 ———
  {
    id: "collegium-1618",
    title: "Collegium Fraternitatis",
    file: "/art/collegium-1618.jpg",
    width: 1000,
    height: 1210,
    source: "historical",
    hand: "wonder-maker",
    work: "Theophilus Schweighardt (Daniel Mögling), Speculum Sophicum Rhodo-Stauroticum",
    year: "1618",
    collection: "Getty Research Institute, via the Internet Archive",
    rights: "Public domain",
    role: "hero",
    print: "multiply",
    focal: { x: 0.469, y: 0.264 },
    usedIn: ["Sanctum home"],
    status: "live",
  },
  {
    id: "speculum-title-1618",
    title: "Title page of the Speculum Sophicum",
    file: "/art/speculum-title-1618.jpg",
    width: 1000,
    height: 1478,
    source: "historical",
    hand: "engraver",
    work: "Schweighardt, Speculum Sophicum Rhodo-Stauroticum",
    year: "1618",
    collection: "Getty Research Institute, via the Internet Archive",
    rights: "Public domain",
    role: "hero",
    print: "multiply",
    usedIn: ["Postulant & Mandami chamber"],
    status: "live",
  },
  {
    id: "pansophia-tree-1618",
    title: "The Tree of Pansophia",
    file: "/art/pansophia-tree-1618.jpg",
    width: 1000,
    height: 1619,
    source: "historical",
    hand: "geometer",
    work: "Schweighardt, Speculum Sophicum Rhodo-Stauroticum",
    year: "1618",
    collection: "Getty Research Institute, via the Internet Archive",
    rights: "Public domain",
    role: "hero",
    print: "multiply",
    usedIn: ["Second Atrium chamber"],
    status: "live",
  },
  {
    id: "ergon-parergon-1618",
    title: "Ergon and Parergon: the Mountain of the Work",
    file: "/art/ergon-parergon-1618.jpg",
    width: 1000,
    height: 1283,
    source: "historical",
    hand: "engraver",
    work: "Schweighardt, Speculum Sophicum Rhodo-Stauroticum",
    year: "1618",
    collection: "Getty Research Institute, via the Internet Archive",
    rights: "Public domain",
    role: "hero",
    print: "multiply",
    usedIn: ["Third Atrium chamber"],
    status: "live",
  },
  {
    id: "fama-headpiece-1615",
    title: "Headpiece ornament",
    file: "/art/fama-headpiece-1615.jpg",
    width: 900,
    height: 189,
    source: "historical",
    hand: "engraver",
    work: "Fama Fraternitatis and Confessio (Danzig edition)",
    year: "1615",
    collection: "Internet Archive",
    rights: "Public domain",
    role: "ornament",
    print: "multiply",
    usedIn: ["Reader: opening of every monograph", "Reader: tailpiece"],
    status: "live",
  },
  {
    id: "fama-initial-d-1615",
    title: "Decorated initial D",
    file: "/art/fama-initial-d-1615.jpg",
    width: 320,
    height: 363,
    source: "historical",
    hand: "engraver",
    work: "Fama Fraternitatis and Confessio (Danzig edition)",
    year: "1615",
    collection: "Internet Archive",
    rights: "Public domain",
    role: "initial",
    print: "multiply",
    usedIn: ["Reader: paragraphs that open with D"],
    status: "live",
  },
  {
    id: "fama-fraktur-1615",
    title: "Fraktur text texture",
    file: "/art/fama-fraktur-1615.jpg",
    width: 900,
    height: 686,
    source: "historical",
    hand: "engraver",
    work: "Fama Fraternitatis and Confessio (Danzig edition)",
    year: "1615",
    collection: "Internet Archive",
    rights: "Public domain",
    role: "texture",
    print: "multiply",
    usedIn: ["Reader: faint band behind section headings"],
    status: "live",
  },

  // ——— Historical: Fludd, Maier, Khunrath ———
  {
    id: "fludd-monochord-1617",
    title: "The Monochord of the World",
    file: "/art/fludd-monochord-1617.jpg",
    width: 1000,
    height: 1427,
    source: "historical",
    hand: "geometer",
    work: "Robert Fludd, Utriusque Cosmi Historia",
    year: "1617",
    collection: "Science History Institute",
    rights: "Public Domain Mark 1.0",
    role: "hero",
    print: "multiply",
    usedIn: ["First Degree chamber"],
    status: "live",
  },
  {
    id: "fludd-microcosm-1617",
    title: "Man the Microcosm",
    file: "/art/fludd-microcosm-1617.jpg",
    width: 1000,
    height: 793,
    source: "historical",
    hand: "engraver",
    work: "Robert Fludd, Utriusque Cosmi Historia (title page)",
    year: "1617",
    collection: "Science History Institute",
    rights: "Public Domain Mark 1.0",
    role: "hero",
    print: "multiply",
    usedIn: ["Second Degree chamber"],
    status: "live",
  },
  {
    id: "fludd-creation-1617",
    title: "Light Breaking Through the Clouds of Creation",
    file: "/art/fludd-creation-1617.jpg",
    width: 1000,
    height: 1138,
    source: "historical",
    hand: "engraver",
    work: "Robert Fludd, Utriusque Cosmi Historia",
    year: "1617",
    collection: "Science History Institute",
    rights: "Public Domain Mark 1.0",
    role: "hero",
    print: "multiply",
    usedIn: ["Fourth Degree chamber"],
    status: "live",
  },
  {
    id: "fludd-macrocosm-1617",
    title: "The Macrocosm",
    file: "/art/fludd-macrocosm-1617.jpg",
    width: 1000,
    height: 961,
    source: "historical",
    hand: "geometer",
    work: "Robert Fludd, Utriusque Cosmi Historia",
    year: "1617",
    collection: "Science History Institute",
    rights: "Public Domain Mark 1.0",
    role: "hero",
    print: "multiply",
    usedIn: ["Tenth Degree chamber", "Practice sessions (until Plate VI)"],
    status: "live",
  },
  {
    id: "maier-atalanta-1617",
    title: "Atalanta Fugiens, title page",
    file: "/art/maier-atalanta-1617.jpg",
    width: 1000,
    height: 1266,
    source: "historical",
    hand: "engraver",
    work: "Michael Maier, engraved by Matthias Merian, Atalanta Fugiens",
    year: "1617",
    collection: "Science History Institute",
    rights: "Public Domain Mark 1.0",
    role: "hero",
    print: "multiply",
    usedIn: ["Fifth Degree chamber"],
    status: "live",
  },
  {
    id: "khunrath-oratory-1609",
    title: "The Oratory-Laboratory",
    file: "/art/khunrath-oratory-1609.jpg",
    width: 900,
    height: 900,
    source: "historical",
    hand: "engraver",
    work: "Heinrich Khunrath, Amphitheatrum Sapientiae Aeternae",
    year: "1609",
    collection: "Science History Institute",
    rights: "Public Domain Mark 1.0",
    role: "figure",
    print: "multiply",
    usedIn: ["Reader: First Atrium figures", "Historical Library room"],
    status: "live",
  },

  // ——— Historical: Splendor Solis (Wellcome photographs of Harley MS 3469) ———
  ...(
    [
      ["splendor-sun-moon", "Sun and Moon: the King and Queen", 800, 1110, "Third Degree chamber"],
      ["splendor-adept", "The Adept with the Vessel of Hermes", 800, 1259, "Sixth Degree chamber"],
      ["splendor-blue-queen", "The Queen in the Crowned Flask", 800, 1510, "Seventh Degree chamber"],
      ["splendor-golden-prince", "The Prince Clad in Gold", 800, 1302, "Eighth Degree chamber"],
      ["splendor-red-king", "The Red King in the Crowned Flask", 800, 1495, "Ninth Degree chamber"],
      ["splendor-peacock", "The Peacock in the Crowned Flask", 800, 1668, "Spare: completion moments"],
    ] as const
  ).map(
    ([id, title, width, height, used]): Plate => ({
      id,
      title,
      file: `/art/${id}.jpg`,
      width,
      height,
      source: "historical",
      hand: "illuminator",
      work: "Splendor Solis, Harley MS 3469 (Wellcome Collection photograph)",
      year: "1582",
      collection: "Wellcome Collection",
      rights: "Public Domain Mark",
      role: "hero",
      print: "multiply",
      usedIn: [used],
      status: "live",
    })
  ),
];

export const PLATE_BY_ID: Record<string, Plate> = Object.fromEntries(PLATES.map((p) => [p.id, p]));

export interface ChamberArt {
  hero: string;
  lead: Hand;
  second: Hand;
  /** Gold-leaf border around the hero (Illuminator chambers). */
  border?: string;
  scene: string;
}

/** Which plate and which hands lead each chamber, keyed by degree slug. */
export const CHAMBER_ART: Record<string, ChamberArt> = {
  mandami: { hero: "speculum-title-1618", lead: "engraver", second: "illuminator", scene: "The gateway: the 1618 title page of the Mirror of the Rose Cross." },
  "atrium-1": { hero: "gemini-1-oratory", lead: "engraver", second: "illuminator", scene: "The oratory-laboratory at morning; one candle burns at the centre." },
  "atrium-2": { hero: "pansophia-tree-1618", lead: "geometer", second: "engraver", scene: "The Tree of Pansophia, all of nature growing toward one light." },
  "atrium-3": { hero: "ergon-parergon-1618", lead: "engraver", second: "wonder-maker", scene: "The mountain of the Work: the threshold before the Temple." },
  "degree-1": { hero: "fludd-monochord-1617", lead: "geometer", second: "engraver", scene: "Fludd's monochord, tuned from earth to heaven." },
  "degree-2": { hero: "fludd-microcosm-1617", lead: "engraver", second: "geometer", scene: "Man the microcosm at the centre of the spheres." },
  "degree-3": { hero: "splendor-sun-moon", lead: "illuminator", second: "engraver", border: "gemini-5-greenery", scene: "Sun and Moon, King and Queen: the vital force in its two currents." },
  "degree-4": { hero: "fludd-creation-1617", lead: "engraver", second: "geometer", scene: "Light breaking through the clouds of creation." },
  "degree-5": { hero: "maier-atalanta-1617", lead: "engraver", second: "geometer", scene: "Atalanta Fugiens: the philosophers' myth set to music." },
  "degree-6": { hero: "splendor-adept", lead: "illuminator", second: "engraver", border: "gemini-5-greenery", scene: "The adept carrying the healing vessel." },
  "degree-7": { hero: "splendor-blue-queen", lead: "illuminator", second: "geometer", border: "gemini-5-greenery", scene: "The queen in her glory inside the crowned flask." },
  "degree-8": { hero: "splendor-golden-prince", lead: "illuminator", second: "engraver", border: "gemini-5-greenery", scene: "The prince in gold succeeds the king: life continued." },
  "degree-9": { hero: "splendor-red-king", lead: "illuminator", second: "engraver", border: "gemini-5-greenery", scene: "The red king in the crowned flask: the Work achieved." },
  "degree-10": { hero: "fludd-macrocosm-1617", lead: "geometer", second: "illuminator", scene: "The whole macrocosm, every sphere at once." },
};

export function getChamberArt(degreeSlug: string): (ChamberArt & { plate: Plate; borderPlate?: Plate }) | null {
  const art = CHAMBER_ART[degreeSlug];
  if (!art) return null;
  const plate = PLATE_BY_ID[art.hero];
  if (!plate) return null;
  return { ...art, plate, borderPlate: art.border ? PLATE_BY_ID[art.border] : undefined };
}

/** The toned, plate-ready version of a monograph diagram, if one has been prepared. */
export function platedDiagramPath(assetPath: string): string {
  return assetPath.replace("/assets/diagrams/", "/assets/diagrams-plate/");
}
