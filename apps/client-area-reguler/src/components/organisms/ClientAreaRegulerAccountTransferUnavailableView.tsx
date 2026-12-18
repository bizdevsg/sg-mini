"use client";

import { useRouter } from "next/navigation";

import { ClientAreaRegulerFundTransferUnavailableModal } from "@/components/molecules/ClientAreaRegulerFundTransferUnavailableModal";
import { ClientAreaRegulerAccountPanel } from "@/components/organisms/ClientAreaRegulerAccountPanel";
import { ClientAreaRegulerAccountHeader } from "@/components/organisms/ClientAreaRegulerAccountHeader";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import type { BreakingNewsItem } from "@/components/organisms/client-area.types";
import type { AppLocale } from "@/locales";

type FundTransferAction = "deposit" | "withdrawal";

type ClientAreaRegulerAccountTransferUnavailableViewProps = {
  action: FundTransferAction;
  breakingNews?: BreakingNewsItem[];
  locale: AppLocale;
};

export function ClientAreaRegulerAccountTransferUnavailableView({
  action,
  breakingNews,
  locale,
}: ClientAreaRegulerAccountTransferUnavailableViewProps) {
  const router = useRouter();
  const accountHref = resolveLocalizedHref(locale, "/client-area/account");

  return (
    <ClientAreaRegulerShell
      activeTab="account"
      breakingNews={breakingNews}
      locale={locale}
      modal={
        <ClientAreaRegulerFundTransferUnavailableModal
          action={action}
          isOpen
          locale={locale}
          onClose={() => router.replace(accountHref)}
        />
      }
    >
      <div className="space-y-6">
        <ClientAreaRegulerAccountHeader locale={locale} />
        <ClientAreaRegulerAccountPanel locale={locale} />
      </div>
    </ClientAreaRegulerShell>
  );
}
