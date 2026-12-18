"use client";

import { ClientAreaRegulerAccountTransferUnavailableView } from "@/components/organisms/ClientAreaRegulerAccountTransferUnavailableView";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerAccountDepositHistoryViewProps = {
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerAccountDepositHistoryView({
  breakingNews,
  locale,
}: ClientAreaRegulerAccountDepositHistoryViewProps) {
  return (
    <ClientAreaRegulerAccountTransferUnavailableView
      action="deposit"
      breakingNews={breakingNews}
      locale={locale}
    />
  );
}
