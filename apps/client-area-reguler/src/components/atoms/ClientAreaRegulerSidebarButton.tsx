import type { LucideIcon } from "lucide-react";
import Link from "next/link";

type ClientAreaRegulerSidebarButtonProps = {
  href: string;
  icon: LucideIcon;
  label: string;
  isActive: boolean;
};

export function ClientAreaRegulerSidebarButton({
  href,
  icon: Icon,
  label,
  isActive,
}: ClientAreaRegulerSidebarButtonProps) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors duration-200 ${isActive
        ? "bg-linear-to-b from-[#ffa000] to-[#ffd814] text-black shadow-[0_4px_14px_rgba(255,160,0,0.25)]"
        : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
        }`}
    >
      <Icon
        className={`h-5 w-5 shrink-0 transition-colors ${
          isActive ? "text-black" : "text-zinc-500 group-hover:text-zinc-300"
        }`}
      />
      <span
        className={`text-sm leading-tight ${isActive ? "font-bold" : "font-medium"}`}
      >
        {label}
      </span>
    </Link>
  );
}
