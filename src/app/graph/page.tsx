import { getKnowledgeGraphData } from "@/db/queries";
import { KnowledgeGraphClient } from "@/components/graph/KnowledgeGraphClient";

export const dynamic = "force-dynamic";

export default async function GraphPage({
  searchParams,
}: {
  searchParams: Promise<{ concept?: string }>;
}) {
  const sp = await searchParams;
  const data = await getKnowledgeGraphData();

  return (
    <KnowledgeGraphClient
      concepts={data.concepts}
      edges={data.edges}
      concurrences={data.concurrences}
      initialConceptSlug={sp.concept}
    />
  );
}
