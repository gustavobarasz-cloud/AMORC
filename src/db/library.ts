import { getLibsqlClient } from "./index";

export interface LibraryShelf {
  slug: string;
  name: string;
  description: string;
}

export interface LibraryItem {
  slug: string;
  shelfSlug: string;
  title: string;
  year: number | null;
  kind: string | null;
  author: string | null;
  language: string;
  sourceUrl: string;
  driveFileId: string | null;
  driveHasPdf: boolean;
  leafCount: number;
  wordCount: number;
}

export interface LibraryDegreeLink {
  itemSlug: string;
  itemTitle: string;
  leafNo: number;
  conceptTerm: string;
  excerpt: string;
}

export interface LibrarySearchHit {
  itemSlug: string;
  itemTitle: string;
  leafNo: number;
  snippet: string;
}

type Row = Record<string, unknown>;

const num = (v: unknown) => (v == null ? null : Number(v));

function toItem(r: Row): LibraryItem {
  return {
    slug: String(r.slug),
    shelfSlug: String(r.shelf_slug),
    title: String(r.title),
    year: num(r.year),
    kind: r.kind == null ? null : String(r.kind),
    author: r.author == null ? null : String(r.author),
    language: String(r.language),
    sourceUrl: String(r.source_url),
    driveFileId: r.drive_file_id == null ? null : String(r.drive_file_id),
    driveHasPdf: Number(r.drive_has_pdf) === 1,
    leafCount: Number(r.leaf_count),
    wordCount: Number(r.word_count),
  };
}

/** True when the database was built with the Historical Library tables. */
async function hasLibrary(): Promise<boolean> {
  const res = await getLibsqlClient().execute(
    "SELECT 1 FROM sqlite_master WHERE type='table' AND name='library_items'"
  );
  return res.rows.length > 0;
}

export async function getLibraryShelves(): Promise<(LibraryShelf & { items: LibraryItem[] })[]> {
  if (!(await hasLibrary())) return [];
  const client = getLibsqlClient();
  const shelves = await client.execute(
    "SELECT slug, name, description FROM library_shelves ORDER BY order_index"
  );
  const items = await client.execute("SELECT * FROM library_items ORDER BY order_index");
  const all = items.rows.map((r) => toItem(r as Row));
  return shelves.rows.map((s) => ({
    slug: String(s.slug),
    name: String(s.name),
    description: String(s.description),
    items: all.filter((i) => i.shelfSlug === String(s.slug)),
  }));
}

export async function getLibraryItem(slug: string) {
  if (!(await hasLibrary())) return null;
  const client = getLibsqlClient();
  const res = await client.execute({
    sql: "SELECT i.*, s.name AS shelf_name FROM library_items i JOIN library_shelves s ON s.slug = i.shelf_slug WHERE i.slug = ?",
    args: [slug],
  });
  if (!res.rows.length) return null;
  const row = res.rows[0] as Row;
  return { ...toItem(row), shelfName: String(row.shelf_name) };
}

export async function getLibraryLeaf(slug: string, leafNo: number) {
  const res = await getLibsqlClient().execute({
    sql: "SELECT text FROM library_leaves WHERE item_slug = ? AND leaf_no = ?",
    args: [slug, leafNo],
  });
  return res.rows.length ? String((res.rows[0] as Row).text) : null;
}

export async function getLibraryLinksForDegree(degreeId: string): Promise<LibraryDegreeLink[]> {
  if (!(await hasLibrary())) return [];
  const res = await getLibsqlClient().execute({
    sql: `SELECT l.item_slug, i.title, l.leaf_no, l.concept_term, l.excerpt
          FROM library_degree_links l JOIN library_items i ON i.slug = l.item_slug
          WHERE l.degree_id = ? ORDER BY l.order_index`,
    args: [degreeId],
  });
  return res.rows.map((r) => ({
    itemSlug: String(r.item_slug),
    itemTitle: String(r.title),
    leafNo: Number(r.leaf_no),
    conceptTerm: String(r.concept_term),
    excerpt: String(r.excerpt),
  }));
}

/** Full-text search across every leaf; optionally inside one item only. */
export async function searchLibrary(query: string, opts: { itemSlug?: string; limit?: number } = {}) {
  const terms = query
    .replace(/["*^():]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => `"${t}"`)
    .join(" ");
  if (!terms || !(await hasLibrary())) return [] as LibrarySearchHit[];
  const args: (string | number)[] = [terms];
  let where = "library_fts MATCH ?";
  if (opts.itemSlug) {
    where += " AND lv.item_slug = ?";
    args.push(opts.itemSlug);
  }
  args.push(opts.limit ?? 30);
  const res = await getLibsqlClient().execute({
    sql: `SELECT lv.item_slug, i.title, lv.leaf_no,
                 snippet(library_fts, 0, '«', '»', '…', 18) AS snip
          FROM library_fts
          JOIN library_leaves lv ON lv.rid = library_fts.rowid
          JOIN library_items i ON i.slug = lv.item_slug
          WHERE ${where} ORDER BY rank LIMIT ?`,
    args,
  });
  return res.rows.map((r) => ({
    itemSlug: String(r.item_slug),
    itemTitle: String(r.title),
    leafNo: Number(r.leaf_no),
    snippet: String(r.snip),
  }));
}

export function driveViewUrl(id: string) {
  return `https://drive.google.com/file/d/${id}/view`;
}
