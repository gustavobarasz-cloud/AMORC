import { notFound } from "next/navigation";
import { getDegreeBySlug } from "@/db/queries";
import { DegreePortalView } from "@/components/journey/DegreePortalView";
import { getLibraryLinksForDegree } from "@/db/library";

export const dynamic = "force-dynamic";

export default async function DegreePortalPage({
  params,
}: {
  params: Promise<{ degreeSlug: string }>;
}) {
  const { degreeSlug } = await params;
  const deg = await getDegreeBySlug(degreeSlug);
  if (!deg) notFound();
  const libraryLinks = await getLibraryLinksForDegree(deg.id);

  return (
    <DegreePortalView
      degree={{
        id: deg.id,
        slug: deg.slug,
        title: deg.title,
        traditionalTitle: deg.traditionalTitle,
        motto: deg.motto,
        summary: deg.summary,
        emblemPath: deg.emblemPath,
        emblemNote: deg.emblemNote,
        accentColor: deg.accentColor,
        sectionName: deg.section?.name ?? "AMORC",
        practiceCount: deg.practiceCount,
        lessons: deg.lessons,
      }}
      libraryLinks={libraryLinks}
    />
  );
}
