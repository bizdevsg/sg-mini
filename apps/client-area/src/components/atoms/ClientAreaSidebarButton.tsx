import Image from "next/image";
import Link from "next/link";

import type { SidebarIconSource } from "@/components/organisms/client-area.shared";

type ClientAreaSidebarButtonProps = {
  href: string;
  icon: SidebarIconSource;
  label: string;
  isActive: boolean;
};

export function ClientAreaSidebarButton({
  href,
  icon,
  label,
  isActive,
}: ClientAreaSidebarButtonProps) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`group relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors duration-200 ${
        isActive
          ? "bg-linear-to-b from-[#ffa000] to-[#ffd814] text-black shadow-[0_4px_14px_rgba(255,160,0,0.25)]"
          : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
      }`}
    >
      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
        <Image
          src={isActive ? icon.active : icon.inactive}
          alt=""
          aria-hidden="true"
          width={48}
          height={48}
          style={{ height: icon.height, width: "auto" }}
          className="object-contain"
        />
      </span>
      <span
        className={`text-sm leading-tight ${isActive ? "font-bold" : "font-medium"}`}
      >
        {label}
      </span>
    </Link>
  );
}
