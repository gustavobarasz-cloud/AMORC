import { NextRequest, NextResponse } from "next/server";
import { searchCurriculum } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? "";
  const degreeSlug = searchParams.get("degree") ?? undefined;
  const archetype = searchParams.get("archetype") ?? undefined;
  const limitParam = Number(searchParams.get("limit") ?? "30");

  if (q.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchCurriculum({
      query: q,
      degreeSlug: degreeSlug || undefined,
      archetype: archetype || undefined,
      limit: Number.isFinite(limitParam) ? limitParam : 30,
    });
    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Search error", results: [] },
      { status: 500 }
    );
  }
}
