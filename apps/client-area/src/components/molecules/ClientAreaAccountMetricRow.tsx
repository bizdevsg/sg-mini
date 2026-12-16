import type { ReactNode } from "react";

type ClientAreaAccountMetricRowProps = {
  className?: string;
  label: string;
  valueClassName?: string;
  value: ReactNode;
};

export function ClientAreaAccountMetricRow({
  className = "",
  label,
  value,
  valueClassName = "text-white",
}: ClientAreaAccountMetricRowProps) {
  return (
    <div
      className={`flex min-w-0 flex-col items-start gap-1 rounded-2xl border border-white/20 bg-linear-to-b from-zinc-900/50 to-black/50 px-3 py-2.5 ${className}`}
    >
      <span className="text-xs text-zinc-400 sm:text-sm">{label}</span>
      <span
        className={`break-all text-sm font-extrabold sm:text-base ${valueClassName}`}
      >
        {value}
      </span>
    </div>
  );
}
