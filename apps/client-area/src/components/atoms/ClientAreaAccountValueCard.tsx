import type { ReactNode } from "react";

type ClientAreaAccountValueCardProps = {
  label: string;
  surfaceClassName: string;
  value: ReactNode;
  valueClassName: string;
};

export function ClientAreaAccountValueCard({
  label,
  surfaceClassName,
  value,
  valueClassName,
}: ClientAreaAccountValueCardProps) {
  return (
    <div className={`min-w-0 rounded-xl px-1 py-2 text-left ${surfaceClassName}`}>
      <span className="block text-xs font-bold uppercase tracking-tight text-zinc-400">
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
