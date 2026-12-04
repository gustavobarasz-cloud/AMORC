import {
  getCurriculumStats,
  getDailyIllumination,
  getSectionsWithDegrees,
} from "@/db/queries";
import { SanctumDashboard } from "@/components/journey/SanctumDashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [sections, stats, dailyIllumination] = await Promise.all([
    getSectionsWithDegrees(),
    getCurriculumStats(),
    getDailyIllumination(),
  ]);

  return (
    <SanctumDashboard
      sections={sections}
      stats={stats}
      dailyIllumination={dailyIllumination}
    />
  );
}
