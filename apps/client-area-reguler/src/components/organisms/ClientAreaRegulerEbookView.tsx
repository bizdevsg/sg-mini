"use client";

import { ClientAreaRegulerEbookPanel } from "@/components/organisms/ClientAreaRegulerEbookPanel";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { EbookCategory } from "@/lib/ebook.shared";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerEbookViewProps = {
  breakingNews?: BreakingNewsItem[];
  categories?: EbookCategory[];
  locale: AppLocale;
};

export function ClientAreaRegulerEbookView({
  breakingNews,
  categories = [],
  locale,
}: ClientAreaRegulerEbookViewProps) {
  return (
    <ClientAreaRegulerShell activeTab="ebook" breakingNews={breakingNews} locale={locale}>
      <ClientAreaRegulerEbookPanel categories={categories} locale={locale} />
    </ClientAreaRegulerShell>
  );
}
