"use client";

import { PUBLIC_WEBSITE_URL } from "@/lib/env";
import { usePathname } from "next/navigation";

import { ClientAreaRegulerButtonLink } from "@/components/atoms/ClientAreaRegulerButtonLink";
import { ClientAreaRegulerFallbackPanel } from "@/components/organisms/ClientAreaRegulerFallbackPanel";
import {
  getRouteFallbackCopy,
  resolveFallbackLocaleFromPathname,
} from "@/lib/route-fallback";

export default function LocalizedNotFound() {
  const pathname = usePathname();
  const locale = resolveFallbackLocaleFromPathname(pathname);
  const copy = getRouteFallbackCopy(locale).siteNotFound;

  return (
    <main className="mx-auto w-full max-w-8xl px-5 py-12 sm:px-8 sm:py-16 mt-5">
      <ClientAreaRegulerFallbackPanel
        badge={copy.badge}
        code="404"
        title={copy.title}
        description={copy.description}
        primaryAction={
          <ClientAreaRegulerButtonLink href={`/${locale}`}>{copy.primaryLabel}</ClientAreaRegulerButtonLink>
        }
        secondaryAction={
          <ClientAreaRegulerButtonLink href={`${PUBLIC_WEBSITE_URL}/${locale}/news`} variant="dark">
            {copy.secondaryLabel}
          </ClientAreaRegulerButtonLink>
        }
      />
    </main>
  );
}
