import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CosmicKeyboardLab } from "@/components/labs/CosmicKeyboardLab";
import { WaveVibrationLab } from "@/components/labs/WaveVibrationLab";
import { TheosophicalReductionLab } from "@/components/labs/TheosophicalReductionLab";

export default async function LabPage({
  params,
}: {
  params: Promise<{ labSlug: string }>;
}) {
  const { labSlug } = await params;

  const validSlugs = ["cosmic-keyboard", "wave-vibration", "theosophical-reduction"];
  if (!validSlugs.includes(labSlug)) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        href="/practice?tab=labs"
        className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Practice Studio
      </Link>

      {labSlug === "cosmic-keyboard" && <CosmicKeyboardLab />}
      {labSlug === "wave-vibration" && <WaveVibrationLab />}
      {labSlug === "theosophical-reduction" && <TheosophicalReductionLab />}
    </div>
  );
}
