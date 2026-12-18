"use client";

import { ClientAreaRegulerEbookCategoryDetailPanel } from "@/components/organisms/ClientAreaRegulerEbookCategoryDetailPanel";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { EbookCategoryDetail } from "@/lib/ebook.shared";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerEbookCategoryDetailViewProps = {
  breakingNews?: BreakingNewsItem[];
  categoryDetail: EbookCategoryDetail;
  locale: AppLocale;
};

export function ClientAreaRegulerEbookCategoryDetailView({
  breakingNews,
  categoryDetail,
  locale,
}: ClientAreaRegulerEbookCategoryDetailViewProps) {
  return (
    <ClientAreaRegulerShell activeTab="ebook" breakingNews={breakingNews} locale={locale}>
      <ClientAreaRegulerEbookCategoryDetailPanel
        categoryDetail={categoryDetail}
        locale={locale}
      />
    </ClientAreaRegulerShell>
  );
}
