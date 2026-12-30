"use client";

import { ClientAreaRegulerAccountReferralPanel } from "@/components/organisms/ClientAreaRegulerAccountReferralPanel";
import { ClientAreaRegulerAccountHeader } from "@/components/organisms/ClientAreaRegulerAccountHeader";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerAccountReferralViewProps = {
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerAccountReferralView({
  breakingNews,
  locale,
}: ClientAreaRegulerAccountReferralViewProps) {
  return (
    <ClientAreaRegulerShell
      activeTab="account"
      breakingNews={breakingNews}
      locale={locale}
    >
      <div className="space-y-6">
        <ClientAreaRegulerAccountHeader locale={locale} />
        <ClientAreaRegulerAccountReferralPanel locale={locale} />
      </div>
    </ClientAreaRegulerShell>
  );
}
