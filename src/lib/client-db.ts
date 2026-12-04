import Dexie, { type Table } from "dexie";

export type SanctumTheme = "parchment" | "sepia" | "midnight";
export type PacingMode = "sanctum_weekly" | "free_study";
export type HighlightColor = "gold" | "teal" | "violet" | "rose";

export interface LessonProgressRecord {
  lessonSlug: string;
  status: "unread" | "in_progress" | "completed";
  lastReadAt: string;
  completedAt?: string;
  scrollPercent: number;
  readCount: number;
}

export interface HighlightRecord {
  id: string;
  lessonSlug: string;
  lessonTitle: string;
  degreeSlug: string;
  blockId: string;
  quotedText: string;
  color: HighlightColor;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReflectionRecord {
  id: string;
  lessonSlug: string;
  lessonTitle: string;
  degreeSlug: string;
  title: string;
  bodyMd: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PracticeLogRecord {
  id: string;
  practiceId: string;
  practiceTitle: string;
  lessonSlug: string;
  degreeSlug: string;
  performedAt: string;
  durationMinutes: number;
  conditions?: string;
  observationsMd: string;
  rating?: number;
}

export interface InitiationReportRecord {
  id: string;
  degreeSlug: string;
  degreeTitle: string;
  performedAt: string;
  sanctumType: "permanent" | "temporary";
  impressionsMd: string;
  createdAt: string;
}

export interface ReviewProgressRecord {
  summaryCardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string;
}

export interface UserPreferencesRecord {
  id: "default";
  theme: SanctumTheme;
  fontSize: number;
  lineHeight: number;
  pacingMode: PacingMode;
  sanctumStartDate: string;
  soundEnabled: boolean;
}

export class SanctumVaultDB extends Dexie {
  lessonProgress!: Table<LessonProgressRecord, string>;
  highlights!: Table<HighlightRecord, string>;
  reflections!: Table<ReflectionRecord, string>;
  practiceLogs!: Table<PracticeLogRecord, string>;
  initiationReports!: Table<InitiationReportRecord, string>;
  reviewProgress!: Table<ReviewProgressRecord, string>;
  userPreferences!: Table<UserPreferencesRecord, string>;

  constructor() {
    super("AMORCDigitalSanctumDB");
    this.version(1).stores({
      lessonProgress: "lessonSlug, status, lastReadAt, completedAt",
      highlights: "id, lessonSlug, degreeSlug, color, createdAt",
      reflections: "id, lessonSlug, degreeSlug, createdAt",
      practiceLogs: "id, practiceId, lessonSlug, degreeSlug, performedAt",
      initiationReports: "id, degreeSlug, performedAt",
      reviewProgress: "summaryCardId, nextReviewAt, lastReviewedAt",
      userPreferences: "id",
    });
  }
}

let vaultInstance: SanctumVaultDB | null = null;

export function getVaultDb(): SanctumVaultDB {
  if (typeof window === "undefined") {
    throw new Error("SanctumVaultDB can only be accessed in the browser.");
  }
  if (!vaultInstance) {
    vaultInstance = new SanctumVaultDB();
  }
  return vaultInstance;
}

export const DEFAULT_PREFERENCES: UserPreferencesRecord = {
  id: "default",
  theme: "parchment",
  fontSize: 18,
  lineHeight: 1.75,
  pacingMode: "free_study",
  sanctumStartDate: new Date().toISOString().slice(0, 10),
  soundEnabled: true,
};

export interface VaultExportPayload {
  schemaVersion: 1;
  exportedAt: string;
  lessonProgress: LessonProgressRecord[];
  highlights: HighlightRecord[];
  reflections: ReflectionRecord[];
  practiceLogs: PracticeLogRecord[];
  initiationReports: InitiationReportRecord[];
  reviewProgress: ReviewProgressRecord[];
  userPreferences: UserPreferencesRecord[];
}

export function serializeVaultPayload(
  data: Omit<VaultExportPayload, "schemaVersion" | "exportedAt">
): string {
  const payload: VaultExportPayload = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    ...data,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseVaultPayload(rawJson: string): VaultExportPayload {
  const parsed = JSON.parse(rawJson) as Partial<VaultExportPayload>;
  if (
    !parsed ||
    parsed.schemaVersion !== 1 ||
    !Array.isArray(parsed.lessonProgress) ||
    !Array.isArray(parsed.highlights) ||
    !Array.isArray(parsed.reflections) ||
    !Array.isArray(parsed.practiceLogs) ||
    !Array.isArray(parsed.initiationReports) ||
    !Array.isArray(parsed.reviewProgress)
  ) {
    throw new Error("Invalid AMORC Digital Sanctum vault backup file.");
  }
  return {
    schemaVersion: 1,
    exportedAt: parsed.exportedAt ?? new Date().toISOString(),
    lessonProgress: parsed.lessonProgress,
    highlights: parsed.highlights,
    reflections: parsed.reflections,
    practiceLogs: parsed.practiceLogs,
    initiationReports: parsed.initiationReports,
    reviewProgress: parsed.reviewProgress,
    userPreferences: Array.isArray(parsed.userPreferences)
      ? parsed.userPreferences
      : [],
  };
}

export async function exportVaultJson(): Promise<string> {
  const db = getVaultDb();
  const [
    lessonProgress,
    highlights,
    reflections,
    practiceLogs,
    initiationReports,
    reviewProgress,
    userPreferences,
  ] = await Promise.all([
    db.lessonProgress.toArray(),
    db.highlights.toArray(),
    db.reflections.toArray(),
    db.practiceLogs.toArray(),
    db.initiationReports.toArray(),
    db.reviewProgress.toArray(),
    db.userPreferences.toArray(),
  ]);

  return serializeVaultPayload({
    lessonProgress,
    highlights,
    reflections,
    practiceLogs,
    initiationReports,
    reviewProgress,
    userPreferences,
  });
}

export async function importVaultJson(
  rawJson: string,
  mode: "merge" | "replace" = "merge"
): Promise<{ importedCounts: Record<string, number> }> {
  const payload = parseVaultPayload(rawJson);
  const db = getVaultDb();

  await db.transaction(
    "rw",
    [
      db.lessonProgress,
      db.highlights,
      db.reflections,
      db.practiceLogs,
      db.initiationReports,
      db.reviewProgress,
      db.userPreferences,
    ],
    async () => {
      if (mode === "replace") {
        await Promise.all([
          db.lessonProgress.clear(),
          db.highlights.clear(),
          db.reflections.clear(),
          db.practiceLogs.clear(),
          db.initiationReports.clear(),
          db.reviewProgress.clear(),
          db.userPreferences.clear(),
        ]);
      }

      if (payload.lessonProgress.length)
        await db.lessonProgress.bulkPut(payload.lessonProgress);
      if (payload.highlights.length)
        await db.highlights.bulkPut(payload.highlights);
      if (payload.reflections.length)
        await db.reflections.bulkPut(payload.reflections);
      if (payload.practiceLogs.length)
        await db.practiceLogs.bulkPut(payload.practiceLogs);
      if (payload.initiationReports.length)
        await db.initiationReports.bulkPut(payload.initiationReports);
      if (payload.reviewProgress.length)
        await db.reviewProgress.bulkPut(payload.reviewProgress);
      if (payload.userPreferences.length)
        await db.userPreferences.bulkPut(payload.userPreferences);
    }
  );

  return {
    importedCounts: {
      lessonProgress: payload.lessonProgress.length,
      highlights: payload.highlights.length,
      reflections: payload.reflections.length,
      practiceLogs: payload.practiceLogs.length,
      initiationReports: payload.initiationReports.length,
      reviewProgress: payload.reviewProgress.length,
    },
  };
}
