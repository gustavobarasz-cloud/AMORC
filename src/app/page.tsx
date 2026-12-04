import {
  getCurriculumStats,
  getSectionsWithDegrees,
} from "@/db/queries";
import { SanctumDashboard } from "@/components/journey/SanctumDashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [sections, stats] = await Promise.all([
    getSectionsWithDegrees(),
    getCurriculumStats(),
  ]);

  return <SanctumDashboard sections={sections} stats={stats} />;
}
