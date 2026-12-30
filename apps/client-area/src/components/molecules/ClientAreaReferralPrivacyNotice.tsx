import { Info } from "lucide-react";

type ClientAreaReferralPrivacyNoticeProps = {
  description: string;
  title: string;
};

export function ClientAreaReferralPrivacyNotice({
  description,
  title,
}: ClientAreaReferralPrivacyNoticeProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 px-5 py-4 text-sm"
      role="note"
    >
      <Info aria-hidden="true" className="h-5 w-5 shrink-0 text-yellow-400" />
      <span className="font-semibold text-yellow-400">{title}</span>
      <span className="text-zinc-300">{description}</span>
    </div>
  );
}
