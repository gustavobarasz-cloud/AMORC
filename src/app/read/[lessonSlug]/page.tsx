import { notFound } from "next/navigation";
import { getLessonDetailBySlug } from "@/db/queries";
import { ReaderShell } from "@/components/sanctum-reader/ReaderShell";

export const dynamic = "force-dynamic";

export default async function ReadLessonPage({
  params,
}: {
  params: Promise<{ lessonSlug: string }>;
}) {
  const { lessonSlug } = await params;
  const data = await getLessonDetailBySlug(lessonSlug);
  if (!data) notFound();

  return (
    <ReaderShell
      lesson={data.lesson}
      degree={data.degree}
      sourceFilename={data.sourceFile?.filename ?? null}
      blocks={data.blocks}
      concurrences={data.concurrences}
      summaryCards={data.summaryCards}
      concepts={data.concepts}
      glossary={data.glossary}
      prevLesson={data.prevLesson}
      nextLesson={data.nextLesson}
    />
  );
}
