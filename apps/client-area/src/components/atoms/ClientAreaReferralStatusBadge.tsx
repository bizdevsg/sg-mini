import type { ReferralLeadStatus } from "@/lib/client-area-referral-overview.shared";

type ClientAreaReferralStatusBadgeProps = {
  label: string;
  status: ReferralLeadStatus;
};

const STATUS_CLASS_NAMES: Record<ReferralLeadStatus, string> = {
  awaiting_kyc: "bg-sky-500/15 text-sky-300",
  incomplete: "bg-zinc-500/20 text-zinc-200",
  no_deposit: "bg-yellow-500/15 text-yellow-400",
};

export function ClientAreaReferralStatusBadge({
  label,
  status,
}: ClientAreaReferralStatusBadgeProps) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold ${STATUS_CLASS_NAMES[status]}`}
    >
      {label}
    </span>
  );
}
