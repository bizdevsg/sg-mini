"use client";

import { ClientAreaRegulerAccountPanel } from "@/components/organisms/ClientAreaRegulerAccountPanel";
import { ClientAreaRegulerAccountHeader } from "@/components/organisms/ClientAreaRegulerAccountHeader";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerAccountViewProps = {
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerAccountView({
  breakingNews,
  locale,
}: ClientAreaRegulerAccountViewProps) {
  return (
    <ClientAreaRegulerShell activeTab="account" breakingNews={breakingNews} locale={locale}>
      <div className="space-y-6">
        <ClientAreaRegulerAccountHeader locale={locale} />
        <ClientAreaRegulerAccountPanel locale={locale} />
      </div>
    </ClientAreaRegulerShell>
  );
}
