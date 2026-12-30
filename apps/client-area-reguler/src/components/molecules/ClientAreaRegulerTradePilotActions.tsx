import Image from "next/image";

import { ClientAreaRegulerTradePilotActionButton } from "@/components/atoms/ClientAreaRegulerTradePilotActionButton";
import type { ClientAreaTradePilotCopy } from "@/lib/client-area-trade-pilot.shared";

type ClientAreaRegulerTradePilotActionsProps = {
  copy: ClientAreaTradePilotCopy;
  disabled?: boolean;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  /** Token unlimited: label tanpa "1 Token". */
  unlimited?: boolean;
};

export function ClientAreaRegulerTradePilotActions({
  copy,
  disabled = false,
  isAnalyzing,
  onAnalyze,
  unlimited = false,
}: ClientAreaRegulerTradePilotActionsProps) {
  return (
    <section className="min-w-0 space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/70 backdrop-blur-sm p-4 sm:rounded-3xl sm:p-5">
      <ClientAreaRegulerTradePilotActionButton
        disabled={disabled || isAnalyzing}
        icon={
          <Image
            alt="Icon Analisis"
            aria-hidden="true"
            className="h-5 w-5 object-contain"
            height={20}
            width={20}
            src="/assets/streamline_ai-science-spark.webp"
          />
        }
        onClick={onAnalyze}
        variant="primary"
      >
        {isAnalyzing
          ? copy.analysisLoadingLabel
          : unlimited
            ? copy.analysisActionUnlimitedLabel
            : copy.analysisActionLabel}
      </ClientAreaRegulerTradePilotActionButton>
    </section>
  );
}
