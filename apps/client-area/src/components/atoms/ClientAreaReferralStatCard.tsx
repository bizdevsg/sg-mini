import type { ReactNode } from "react";

type ClientAreaReferralStatCardProps = {
  /** Optional caption under the value. */
  hint?: string;
  icon: ReactNode;
  label: string;
  value: string;
};

export function ClientAreaReferralStatCard({
  hint,
  icon,
  label,
  value,
}: ClientAreaReferralStatCardProps) {
  return (
    <div className="flex min-w-0 items-center gap-4 rounded-3xl border border-white/10 bg-zinc-900/70 p-5 backdrop-blur-lg sm:p-6">
      <span className="flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl border border-yellow-500/20 bg-yellow-500/10 text-yellow-400">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm text-zinc-300">{label}</p>
        <p className="truncate text-2xl font-bold leading-tight text-white">
          {value}
        </p>
        {/* {hint ? <p className="text-sm text-zinc-400">{hint}</p> : null} */}
      </div>
    </div>
  );
}
