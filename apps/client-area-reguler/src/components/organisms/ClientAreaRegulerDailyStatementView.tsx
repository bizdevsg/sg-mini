"use client";

import { ClientAreaRegulerAccountHeader } from "@/components/organisms/ClientAreaRegulerAccountHeader";
import { ClientAreaRegulerDailyStatementPanel } from "@/components/organisms/ClientAreaRegulerDailyStatementPanel";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerDailyStatementViewProps = {
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerDailyStatementView({
  breakingNews,
  locale,
}: ClientAreaRegulerDailyStatementViewProps) {
  return (
    <ClientAreaRegulerShell activeTab="account" breakingNews={breakingNews} locale={locale}>
      <div className="space-y-6">
        <ClientAreaRegulerAccountHeader locale={locale} />
        <ClientAreaRegulerDailyStatementPanel locale={locale} />
      </div>
    </ClientAreaRegulerShell>
  );
}
