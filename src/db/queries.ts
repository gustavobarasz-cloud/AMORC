import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb, getLibsqlClient } from "./index";
import {
  concepts,
  concurrences,
  degrees,
  lessonBlocks,
  lessonConcepts,
  lessons,
  practices,
  sections,
  sourceFiles,
  summaryCards,
} from "./schema";

export async function getSectionsWithDegrees() {
  const db = getDb();
  const [secRows, degRows, lessonRows] = await Promise.all([
    db.select().from(sections).orderBy(asc(sections.orderIndex)),
    db.select().from(degrees).orderBy(asc(degrees.orderIndex)),
    db
      .select({
        id: lessons.id,
        slug: lessons.slug,
        degreeId: lessons.degreeId,
        archetype: lessons.archetype,
        numberLabel: lessons.numberLabel,
        title: lessons.title,
        estimatedMinutes: lessons.estimatedMinutes,
        orderIndex: lessons.orderIndex,
      })
      .from(lessons)
      .orderBy(asc(lessons.orderIndex)),
  ]);

  const lessonsByDegree = new Map<string, typeof lessonRows>();
  for (const les of lessonRows) {
    const arr = lessonsByDegree.get(les.degreeId) ?? [];
    arr.push(les);
    lessonsByDegree.set(les.degreeId, arr);
  }

  return secRows.map((sec) => ({
    ...sec,
    degrees: degRows
      .filter((d) => d.sectionId === sec.id)
      .map((d) => ({
        ...d,
        lessons: lessonsByDegree.get(d.id) ?? [],
      })),
  }));
}

export async function getCurriculumStats() {
  const db = getDb();
  const [
    [lessonCount],
    [practiceCount],
    [summaryCount],
    [concurrenceCount],
    [conceptCount],
    [sourceCount],
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(lessons),
    db.select({ count: sql<number>`count(*)` }).from(practices),
    db.select({ count: sql<number>`count(*)` }).from(summaryCards),
    db.select({ count: sql<number>`count(*)` }).from(concurrences),
    db.select({ count: sql<number>`count(*)` }).from(concepts),
    db.select({ count: sql<number>`count(*)` }).from(sourceFiles),
  ]);

  return {
    lessons: Number(lessonCount?.count ?? 0),
    practices: Number(practiceCount?.count ?? 0),
    summaryCards: Number(summaryCount?.count ?? 0),
    concurrences: Number(concurrenceCount?.count ?? 0),
    concepts: Number(conceptCount?.count ?? 0),
    sourceFiles: Number(sourceCount?.count ?? 0),
  };
}

export async function getFirstLessonsOrdered(limit = 5) {
  const db = getDb();
  return db
    .select({
      slug: lessons.slug,
      title: lessons.title,
      numberLabel: lessons.numberLabel,
      archetype: lessons.archetype,
      estimatedMinutes: lessons.estimatedMinutes,
      degreeTitle: degrees.title,
      degreeSlug: degrees.slug,
      accentColor: degrees.accentColor,
    })
    .from(lessons)
    .innerJoin(degrees, eq(lessons.degreeId, degrees.id))
    .orderBy(asc(degrees.orderIndex), asc(lessons.orderIndex))
    .limit(limit);
}

export async function getDegreeBySlug(degreeSlug: string) {
  const db = getDb();
  const [deg] = await db
    .select()
    .from(degrees)
    .where(eq(degrees.slug, degreeSlug))
    .limit(1);
  if (!deg) return null;

  const [sec] = await db
    .select()
    .from(sections)
    .where(eq(sections.id, deg.sectionId))
    .limit(1);

  const degLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.degreeId, deg.id))
    .orderBy(asc(lessons.orderIndex));

  const degPractices = await db
    .select()
    .from(practices)
    .where(eq(practices.degreeId, deg.id));

  return {
    ...deg,
    section: sec ?? null,
    lessons: degLessons,
    practiceCount: degPractices.length,
  };
}

export async function getLessonDetailBySlug(lessonSlug: string) {
  const db = getDb();
  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.slug, lessonSlug))
    .limit(1);
  if (!lesson) return null;

  const [deg] = await db
    .select()
    .from(degrees)
    .where(eq(degrees.id, lesson.degreeId))
    .limit(1);

  const [sec] = deg
    ? await db
        .select()
        .from(sections)
        .where(eq(sections.id, deg.sectionId))
        .limit(1)
    : [null];

  const [src] = await db
    .select()
    .from(sourceFiles)
    .where(eq(sourceFiles.id, lesson.sourceFileId))
    .limit(1);

  const [blocks, concRows, pracRows, sumRows, conceptRows, allDegLessons] =
    await Promise.all([
      db
        .select()
        .from(lessonBlocks)
        .where(eq(lessonBlocks.lessonId, lesson.id))
        .orderBy(asc(lessonBlocks.orderIndex)),
      db
        .select()
        .from(concurrences)
        .where(eq(concurrences.lessonId, lesson.id)),
      db.select().from(practices).where(eq(practices.lessonId, lesson.id)),
      db
        .select()
        .from(summaryCards)
        .where(eq(summaryCards.lessonId, lesson.id))
        .orderBy(asc(summaryCards.orderIndex)),
      db
        .select({
          slug: concepts.slug,
          term: concepts.term,
          category: concepts.category,
          shortDefinition: concepts.shortDefinition,
          mentionCount: lessonConcepts.mentionCount,
          isPrimary: lessonConcepts.isPrimary,
        })
        .from(lessonConcepts)
        .innerJoin(concepts, eq(lessonConcepts.conceptId, concepts.id))
        .where(eq(lessonConcepts.lessonId, lesson.id))
        .orderBy(desc(lessonConcepts.mentionCount)),
      db
        .select({
          slug: lessons.slug,
          title: lessons.title,
          numberLabel: lessons.numberLabel,
          orderIndex: lessons.orderIndex,
        })
        .from(lessons)
        .where(eq(lessons.degreeId, lesson.degreeId))
        .orderBy(asc(lessons.orderIndex)),
    ]);

  // Previous / Next across degree
  const idx = allDegLessons.findIndex((l) => l.slug === lesson.slug);
  const prevLesson = idx > 0 ? allDegLessons[idx - 1] : null;
  const nextLesson =
    idx >= 0 && idx < allDegLessons.length - 1 ? allDegLessons[idx + 1] : null;

  // Fetch all concepts for inline Glossary tooltips
  const allGlossaryConcepts = await db
    .select({
      slug: concepts.slug,
      term: concepts.term,
      aliasesJson: concepts.aliasesJson,
      category: concepts.category,
      shortDefinition: concepts.shortDefinition,
    })
    .from(concepts);

  return {
    lesson,
    degree: deg ?? null,
    section: sec ?? null,
    sourceFile: src ?? null,
    blocks,
    concurrences: concRows,
    practices: pracRows,
    summaryCards: sumRows,
    concepts: conceptRows,
    glossary: allGlossaryConcepts,
    prevLesson,
    nextLesson,
  };
}

export async function getAllPracticesAndSummaries() {
  const db = getDb();
  const [pracRows, sumRows, degRows] = await Promise.all([
    db
      .select({
        id: practices.id,
        lessonId: practices.lessonId,
        degreeId: practices.degreeId,
        title: practices.title,
        category: practices.category,
        sourceSection: practices.sourceSection,
        instructionsMd: practices.instructionsMd,
        vowelSound: practices.vowelSound,
        suggestedMinutes: practices.suggestedMinutes,
        interactiveLabSlug: practices.interactiveLabSlug,
        lessonSlug: lessons.slug,
        lessonTitle: lessons.title,
        degreeTitle: degrees.title,
        degreeSlug: degrees.slug,
        degreeOrder: degrees.orderIndex,
        accentColor: degrees.accentColor,
      })
      .from(practices)
      .innerJoin(lessons, eq(practices.lessonId, lessons.id))
      .innerJoin(degrees, eq(practices.degreeId, degrees.id))
      .orderBy(asc(degrees.orderIndex), asc(lessons.orderIndex)),
    db
      .select({
        id: summaryCards.id,
        lessonId: summaryCards.lessonId,
        degreeId: summaryCards.degreeId,
        orderIndex: summaryCards.orderIndex,
        principleText: summaryCards.principleText,
        promptQuestion: summaryCards.promptQuestion,
        lessonSlug: lessons.slug,
        lessonTitle: lessons.title,
        degreeTitle: degrees.title,
        degreeSlug: degrees.slug,
        degreeOrder: degrees.orderIndex,
        accentColor: degrees.accentColor,
      })
      .from(summaryCards)
      .innerJoin(lessons, eq(summaryCards.lessonId, lessons.id))
      .innerJoin(degrees, eq(summaryCards.degreeId, degrees.id))
      .orderBy(asc(degrees.orderIndex), asc(lessons.orderIndex), asc(summaryCards.orderIndex)),
    db.select().from(degrees).orderBy(asc(degrees.orderIndex)),
  ]);

  return { practices: pracRows, summaryCards: sumRows, degrees: degRows };
}

export async function getKnowledgeGraphData() {
  const db = getDb();
  const [conceptRows, edgeRows, concRows] = await Promise.all([
    db.select().from(concepts),
    db
      .select({
        lessonId: lessonConcepts.lessonId,
        conceptId: lessonConcepts.conceptId,
        mentionCount: lessonConcepts.mentionCount,
        isPrimary: lessonConcepts.isPrimary,
        excerpt: lessonConcepts.excerpt,
        lessonSlug: lessons.slug,
        lessonTitle: lessons.title,
        numberLabel: lessons.numberLabel,
        lessonOrder: lessons.orderIndex,
        degreeSlug: degrees.slug,
        degreeTitle: degrees.title,
        degreeOrder: degrees.orderIndex,
        accentColor: degrees.accentColor,
      })
      .from(lessonConcepts)
      .innerJoin(lessons, eq(lessonConcepts.lessonId, lessons.id))
      .innerJoin(degrees, eq(lessons.degreeId, degrees.id))
      .orderBy(asc(degrees.orderIndex), asc(lessons.orderIndex)),
    db
      .select({
        id: concurrences.id,
        kind: concurrences.kind,
        authorName: concurrences.authorName,
        authorEra: concurrences.authorEra,
        introText: concurrences.introText,
        quoteText: concurrences.quoteText,
        lessonSlug: lessons.slug,
        lessonTitle: lessons.title,
        degreeTitle: degrees.title,
        degreeSlug: degrees.slug,
        accentColor: degrees.accentColor,
      })
      .from(concurrences)
      .innerJoin(lessons, eq(concurrences.lessonId, lessons.id))
      .innerJoin(degrees, eq(lessons.degreeId, degrees.id))
      .orderBy(asc(concurrences.authorName), asc(degrees.orderIndex)),
  ]);

  return {
    concepts: conceptRows,
    edges: edgeRows,
    concurrences: concRows,
  };
}

export async function getPreSanctumSummaryCards(lessonSlugs: string[]) {
  if (lessonSlugs.length === 0) return [];
  const db = getDb();
  return db
    .select({
      id: summaryCards.id,
      principleText: summaryCards.principleText,
      lessonSlug: lessons.slug,
      lessonTitle: lessons.title,
    })
    .from(summaryCards)
    .innerJoin(lessons, eq(summaryCards.lessonId, lessons.id))
    .where(inArray(lessons.slug, lessonSlugs))
    .orderBy(asc(summaryCards.orderIndex))
    .limit(8);
}

export async function getDailyIllumination() {
  const db = getDb();
  const daySeed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));

  const [concRows, sumRows] = await Promise.all([
    db
      .select({
        authorName: concurrences.authorName,
        authorEra: concurrences.authorEra,
        quoteText: concurrences.quoteText,
        lessonSlug: lessons.slug,
        lessonTitle: lessons.title,
        degreeTitle: degrees.title,
      })
      .from(concurrences)
      .innerJoin(lessons, eq(concurrences.lessonId, lessons.id))
      .innerJoin(degrees, eq(lessons.degreeId, degrees.id))
      .limit(120),
    db
      .select({
        principleText: summaryCards.principleText,
        lessonSlug: lessons.slug,
        lessonTitle: lessons.title,
        degreeTitle: degrees.title,
      })
      .from(summaryCards)
      .innerJoin(lessons, eq(summaryCards.lessonId, lessons.id))
      .innerJoin(degrees, eq(lessons.degreeId, degrees.id))
      .limit(200),
  ]);

  const quote =
    concRows.length > 0 ? concRows[daySeed % concRows.length] : null;
  const principle =
    sumRows.length > 0 ? sumRows[(daySeed * 7) % sumRows.length] : null;

  return { quote, principle };
}

export interface SearchOptions {
  query: string;
  degreeSlug?: string;
  archetype?: string;
  limit?: number;
}

export async function searchCurriculum(opts: SearchOptions) {
  const raw = opts.query.trim();
  if (raw.length < 2) return [];

  // Build safe FTS5 query from words
  const tokens = raw
    .replace(/["'*()]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return [];
  const ftsQuery = tokens.map((t) => `"${t}"*`).join(" AND ");

  const client = getLibsqlClient();
  const limit = Math.min(opts.limit ?? 30, 60);

  const conditions: string[] = ["lessons_fts MATCH ?"];
  const args: (string | number)[] = [ftsQuery];

  if (opts.degreeSlug) {
    conditions.push("d.slug = ?");
    args.push(opts.degreeSlug);
  }
  if (opts.archetype) {
    conditions.push("l.archetype = ?");
    args.push(opts.archetype);
  }
  args.push(limit);

  const sqlQuery = `
    SELECT
      l.slug AS slug,
      l.title AS title,
      l.number_label AS numberLabel,
      l.archetype AS archetype,
      l.estimated_minutes AS estimatedMinutes,
      d.title AS degreeTitle,
      d.slug AS degreeSlug,
      d.accent_color AS accentColor,
      snippet(lessons_fts, 4, '<mark>', '</mark>', ' … ', 28) AS snippet
    FROM lessons_fts
    INNER JOIN lessons l ON l.id = lessons_fts.lesson_id
    INNER JOIN degrees d ON d.id = l.degree_id
    WHERE ${conditions.join(" AND ")}
    ORDER BY bm25(lessons_fts, 10.0, 4.0, 2.0, 3.0, 2.0)
    LIMIT ?
  `;

  const res = await client.execute({ sql: sqlQuery, args });
  return res.rows.map((r) => ({
    slug: String(r.slug),
    title: String(r.title),
    numberLabel: String(r.numberLabel),
    archetype: String(r.archetype),
    estimatedMinutes: Number(r.estimatedMinutes),
    degreeTitle: String(r.degreeTitle),
    degreeSlug: String(r.degreeSlug),
    accentColor: String(r.accentColor),
    snippet: String(r.snippet ?? ""),
  }));
}
