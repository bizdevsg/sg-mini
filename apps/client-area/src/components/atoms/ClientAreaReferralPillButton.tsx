import type { ReactNode } from "react";

type ClientAreaReferralPillButtonProps = {
  active: boolean;
  children: ReactNode;
  /** Small counter shown inside a tab. */
  count?: number;
  onClick: () => void;
  /** "tab" is a large tab with a counter, "chip" is a small filter pill. */
  variant: "chip" | "tab";
};

const BASE_CLASS_NAMES =
  "inline-flex shrink-0 items-center gap-2 font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500/60";

const VARIANT_CLASS_NAMES = {
  chip: {
    active: "justify-center rounded-full border border-yellow-500/40 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-400 sm:px-4 sm:py-1.5 sm:text-sm",
    idle: "justify-center rounded-full border border-white/15 px-3 py-2 text-xs text-zinc-200 hover:border-yellow-500/40 hover:text-yellow-300 sm:px-4 sm:py-1.5 sm:text-sm",
  },
  tab: {
    active: "rounded-xl bg-yellow-400 px-6 py-3 text-base text-black",
    idle: "rounded-xl px-6 py-3 text-base text-zinc-200 hover:text-yellow-300",
  },
} as const;

export function ClientAreaReferralPillButton({
  active,
  children,
  count,
  onClick,
  variant,
}: ClientAreaReferralPillButtonProps) {
  const isTab = variant === "tab";

  return (
    <button
      {...(isTab
        ? { "aria-selected": active, role: "tab" }
        : { "aria-pressed": active })}
      className={`${BASE_CLASS_NAMES} ${
        VARIANT_CLASS_NAMES[variant][active ? "active" : "idle"]
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
      {count !== undefined ? (
        <span
          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
            active ? "bg-black/15 text-black" : "bg-zinc-700 text-zinc-100"
          }`}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}
