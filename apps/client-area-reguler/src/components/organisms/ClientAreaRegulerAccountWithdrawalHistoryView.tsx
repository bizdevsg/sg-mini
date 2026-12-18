"use client";

import { ClientAreaRegulerAccountTransferUnavailableView } from "@/components/organisms/ClientAreaRegulerAccountTransferUnavailableView";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerAccountWithdrawalHistoryViewProps = {
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerAccountWithdrawalHistoryView({
  breakingNews,
  locale,
}: ClientAreaRegulerAccountWithdrawalHistoryViewProps) {
  return (
    <ClientAreaRegulerAccountTransferUnavailableView
      action="withdrawal"
      breakingNews={breakingNews}
      locale={locale}
    />
  );
}
