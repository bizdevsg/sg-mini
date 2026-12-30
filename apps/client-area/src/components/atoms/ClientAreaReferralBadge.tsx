import type { ReactNode } from "react";

type ClientAreaReferralBadgeTone = "period" | "sample";

type ClientAreaReferralBadgeProps = {
  children: ReactNode;
  tone: ClientAreaReferralBadgeTone;
};

const TONE_CLASS_NAMES: Record<ClientAreaReferralBadgeTone, string> = {
  period: "rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200",
  sample:
    "rounded-full bg-yellow-500/15 px-3 py-1 text-xs font-semibold text-yellow-400",
};

export function ClientAreaReferralBadge({
  children,
  tone,
}: ClientAreaReferralBadgeProps) {
  return (
    <span className={`shrink-0 ${TONE_CLASS_NAMES[tone]}`}>{children}</span>
  );
}
