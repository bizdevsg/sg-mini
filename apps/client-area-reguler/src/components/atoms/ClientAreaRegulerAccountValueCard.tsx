import type { ReactNode } from "react";

type ClientAreaRegulerAccountValueCardProps = {
  label: string;
  surfaceClassName: string;
  value: ReactNode;
  valueClassName: string;
};

export function ClientAreaRegulerAccountValueCard({
  label,
  surfaceClassName,
  value,
  valueClassName,
}: ClientAreaRegulerAccountValueCardProps) {
  return (
    <div className={`min-w-0 rounded-xl px-3 py-2 text-center ${surfaceClassName}`}>
      <span className="block text-xs font-bold uppercase tracking-tight text-neutral-800">
        {label}
      </span>
      <span
        className={`mt-1 block break-words text-xl font-black leading-tight ${valueClassName}`}
      >
        {value}
      </span>
    </div>
  );
}
