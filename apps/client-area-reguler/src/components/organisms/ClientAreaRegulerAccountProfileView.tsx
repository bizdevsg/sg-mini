"use client";

import { ClientAreaRegulerAccountHeader } from "@/components/organisms/ClientAreaRegulerAccountHeader";
import { ClientAreaRegulerAccountProfilePanel } from "@/components/organisms/ClientAreaRegulerAccountProfilePanel";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerAccountProfileViewProps = {
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerAccountProfileView({
  breakingNews,
  locale,
}: ClientAreaRegulerAccountProfileViewProps) {
  return (
    <ClientAreaRegulerShell activeTab="account" breakingNews={breakingNews} locale={locale}>
      <div className="space-y-6">
        <ClientAreaRegulerAccountHeader locale={locale} />
        <ClientAreaRegulerAccountProfilePanel locale={locale} />
      </div>
    </ClientAreaRegulerShell>
  );
}
