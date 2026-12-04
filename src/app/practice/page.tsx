import { getAllPracticesAndSummaries } from "@/db/queries";
import { PracticeStudioClient } from "@/components/practice/PracticeStudioClient";

export const dynamic = "force-dynamic";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  const { practices, summaryCards } = await getAllPracticesAndSummaries();

  return (
    <PracticeStudioClient
      practices={practices}
      summaryCards={summaryCards}
      initialTab={sp.tab}
    />
  );
}
