import { NextResponse } from "next/server";
import { getKnowledgeGraphData } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getKnowledgeGraphData();
  return NextResponse.json(data);
}
