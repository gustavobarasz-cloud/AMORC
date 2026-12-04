import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getLabMeta } from "@/lib/labs-registry";
import { CosmicKeyboardLab } from "@/components/labs/CosmicKeyboardLab";
import { WaveVibrationLab } from "@/components/labs/WaveVibrationLab";
import { TheosophicalReductionLab } from "@/components/labs/TheosophicalReductionLab";
import { CandleGazingLab } from "@/components/labs/CandleGazingLab";
import { LawOfTriangleLab } from "@/components/labs/LawOfTriangleLab";
import { VowelIntonationLab } from "@/components/labs/VowelIntonationLab";
import { PsychicCentersLab } from "@/components/labs/PsychicCentersLab";

export default async function LabPage({
  params,
}: {
  params: Promise<{ labSlug: string }>;
}) {
  const { labSlug } = await params;
  const meta = getLabMeta(labSlug);
  if (!meta) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/practice?tab=labs"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Practice Studio
        </Link>
        <Link
          href={`/read/${meta.featuredLessonSlug}`}
          className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
        >
          Open Linked Monograph →
        </Link>
      </div>

      {labSlug === "cosmic-keyboard" && <CosmicKeyboardLab />}
      {labSlug === "wave-vibration" && <WaveVibrationLab />}
      {labSlug === "theosophical-reduction" && <TheosophicalReductionLab />}
      {labSlug === "candle-gazing" && <CandleGazingLab />}
      {labSlug === "law-of-triangle" && <LawOfTriangleLab />}
      {labSlug === "vowel-studio" && <VowelIntonationLab />}
      {labSlug === "psychic-centers" && <PsychicCentersLab />}
    </div>
  );
}
