import type { ReactNode } from "react";

type ClientAreaRegulerAccountMetricRowProps = {
  className?: string;
  label: string;
  value: ReactNode;
  withDivider: boolean;
};

export function ClientAreaRegulerAccountMetricRow({
  className = "",
  label,
  value,
  withDivider,
}: ClientAreaRegulerAccountMetricRowProps) {
  return (
    <div
      className={`flex flex-col items-center justify-between gap-3 ${className} ${
        withDivider ? "border-b border-black/10 py-3" : "py-3"
      }`}
    >
      <span className="flex min-w-0 items-center gap-2 text-sm text-neutral-800">{label}</span>
      <span className="text-right text-lg font-bold text-black sm:text-xl">{value}</span>
    </div>
  );
}
