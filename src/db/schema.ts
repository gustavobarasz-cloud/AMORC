import {
  sqliteTable,
  text,
  integer,
  uniqueIndex,
  index,
} from "drizzle-orm/sqlite-core";

export const sections = sqliteTable("sections", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  orderIndex: integer("order_index").notNull(),
  accentColor: text("accent_color").notNull(),
});

export const degrees = sqliteTable("degrees", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  sectionId: text("section_id")
    .notNull()
    .references(() => sections.id),
  orderIndex: integer("order_index").notNull(),
  title: text("title").notNull(),
  traditionalTitle: text("traditional_title"),
  motto: text("motto"),
  summary: text("summary").notNull(),
  emblemPath: text("emblem_path"),
  emblemNote: text("emblem_note"),
  accentColor: text("accent_color").notNull(),
});

export const sourceFiles = sqliteTable("source_files", {
  id: text("id").primaryKey(),
  gdriveFileId: text("gdrive_file_id").notNull().unique(),
  filename: text("filename").notNull(),
  folderSource: text("folder_source").notNull(),
  revisionDate: text("revision_date"),
  catalogCode: text("catalog_code"),
  copyrightYear: text("copyright_year"),
  pageCount: integer("page_count").notNull(),
  archetype: text("archetype").notNull(),
  parseStatus: text("parse_status").notNull(),
});

export const lessons = sqliteTable(
  "lessons",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    degreeId: text("degree_id")
      .notNull()
      .references(() => degrees.id),
    sourceFileId: text("source_file_id")
      .notNull()
      .references(() => sourceFiles.id),
    gdriveFileId: text("gdrive_file_id").notNull(),
    archetype: text("archetype").notNull(),
    numberLabel: text("number_label").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    greeting: text("greeting"),
    signoff: text("signoff"),
    emblemNote: text("emblem_note"),
    wordCount: integer("word_count").notNull().default(0),
    estimatedMinutes: integer("estimated_minutes").notNull().default(10),
    orderIndex: integer("order_index").notNull(),
    hasConcurrence: integer("has_concurrence", { mode: "boolean" })
      .notNull()
      .default(false),
    hasPracticalApp: integer("has_practical_app", { mode: "boolean" })
      .notNull()
      .default(false),
    hasSummary: integer("has_summary", { mode: "boolean" })
      .notNull()
      .default(false),
    interactiveLabSlug: text("interactive_lab_slug"),
    pageStart: integer("page_start").notNull().default(1),
    pageEnd: integer("page_end").notNull().default(1),
  },
  (table) => [
    index("idx_lessons_degree_order").on(table.degreeId, table.orderIndex),
    index("idx_lessons_archetype").on(table.archetype),
  ]
);

export const lessonBlocks = sqliteTable(
  "lesson_blocks",
  {
    id: text("id").primaryKey(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id),
    part: text("part").notNull(),
    blockType: text("block_type").notNull(),
    headingText: text("heading_text"),
    contentMd: text("content_md").notNull(),
    assetPath: text("asset_path"),
    orderIndex: integer("order_index").notNull(),
  },
  (table) => [
    index("idx_blocks_lesson_order").on(table.lessonId, table.orderIndex),
  ]
);

export const concurrences = sqliteTable(
  "concurrences",
  {
    id: text("id").primaryKey(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id),
    kind: text("kind").notNull(),
    authorName: text("author_name").notNull(),
    authorEra: text("author_era"),
    sourceWork: text("source_work"),
    introText: text("intro_text").notNull(),
    quoteText: text("quote_text").notNull(),
  },
  (table) => [
    index("idx_concurrences_author").on(table.authorName),
    index("idx_concurrences_lesson").on(table.lessonId),
  ]
);

export const practices = sqliteTable(
  "practices",
  {
    id: text("id").primaryKey(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id),
    degreeId: text("degree_id")
      .notNull()
      .references(() => degrees.id),
    title: text("title").notNull(),
    category: text("category").notNull(),
    sourceSection: text("source_section").notNull(),
    instructionsMd: text("instructions_md").notNull(),
    vowelSound: text("vowel_sound"),
    suggestedMinutes: integer("suggested_minutes").notNull().default(10),
    materialsJson: text("materials_json").notNull().default("[]"),
    interactiveLabSlug: text("interactive_lab_slug"),
  },
  (table) => [
    index("idx_practices_degree").on(table.degreeId),
    index("idx_practices_category").on(table.category),
  ]
);

export const summaryCards = sqliteTable(
  "summary_cards",
  {
    id: text("id").primaryKey(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id),
    degreeId: text("degree_id")
      .notNull()
      .references(() => degrees.id),
    orderIndex: integer("order_index").notNull(),
    principleText: text("principle_text").notNull(),
    promptQuestion: text("prompt_question").notNull(),
  },
  (table) => [
    index("idx_summary_cards_lesson").on(table.lessonId, table.orderIndex),
  ]
);

export const concepts = sqliteTable("concepts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  term: text("term").notNull(),
  aliasesJson: text("aliases_json").notNull().default("[]"),
  category: text("category").notNull(),
  shortDefinition: text("short_definition").notNull(),
  evolutionSummary: text("evolution_summary").notNull(),
});

export const lessonConcepts = sqliteTable(
  "lesson_concepts",
  {
    id: text("id").primaryKey(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id),
    conceptId: text("concept_id")
      .notNull()
      .references(() => concepts.id),
    mentionCount: integer("mention_count").notNull().default(1),
    isPrimary: integer("is_primary", { mode: "boolean" })
      .notNull()
      .default(false),
    excerpt: text("excerpt").notNull(),
  },
  (table) => [
    uniqueIndex("idx_lesson_concept_unique").on(table.lessonId, table.conceptId),
    index("idx_lc_concept").on(table.conceptId),
  ]
);
