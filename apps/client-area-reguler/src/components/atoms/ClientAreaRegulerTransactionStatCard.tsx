import type { ReactNode } from "react";

type ClientAreaRegulerTransactionStatCardProps = {
  label: string;
  value: ReactNode;
  valueClassName?: string;
};

export function ClientAreaRegulerTransactionStatCard({
  label,
  value,
  valueClassName = "text-white",
}: ClientAreaRegulerTransactionStatCardProps) {
  return (
    <div className="rounded-lg border border-zinc-500/20 bg-linear-to-br from-zinc-900/50 to-black/50 p-3">
      <h6 className="text-sm font-semibold text-zinc-300">{label}</h6>
      <p
        className={`text-2xl font-bold tabular-nums ${valueClassName}`}
      >
        {value}
      </p>
    </div>
  );
}
