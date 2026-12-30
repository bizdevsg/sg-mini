"use client";

import { usePathname } from "next/navigation";

import { ClientAreaRegulerFallbackScreen } from "@/components/organisms/ClientAreaRegulerFallbackScreen";
import { resolveFallbackLocaleFromPathname } from "@/lib/route-fallback";

export default function ClientAreaNotFound() {
  const pathname = usePathname();
  const locale = resolveFallbackLocaleFromPathname(pathname);

  return <ClientAreaRegulerFallbackScreen locale={locale} mode="not-found" />;
}
