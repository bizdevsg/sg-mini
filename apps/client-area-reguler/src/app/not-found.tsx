"use client";

import { usePathname } from "next/navigation";

import { ClientAreaRegulerButtonLink } from "@/components/atoms/ClientAreaRegulerButtonLink";
import { ClientAreaRegulerFallbackPanel } from "@/components/organisms/ClientAreaRegulerFallbackPanel";
import {
  getRouteFallbackCopy,
  resolveFallbackLocaleFromPathname,
} from "@/lib/route-fallback";

export default function NotFound() {
  const pathname = usePathname();
  const locale = resolveFallbackLocaleFromPathname(pathname);
  const copy = getRouteFallbackCopy(locale).siteNotFound;

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16 sm:px-8">
      <div className="w-full max-w-5xl">
        <ClientAreaRegulerFallbackPanel
          badge={copy.badge}
          code="404 Not Found"
          title={copy.title}
          description={copy.description}
          primaryAction={
            <ClientAreaRegulerButtonLink href={`/${locale}`}>{copy.primaryLabel}</ClientAreaRegulerButtonLink>
          }
        />
      </div>
    </main>
  );
}
