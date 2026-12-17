"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ChevronRight,
  FileClock,
  Lock,
  UserPen,
  Users,
  type LucideIcon,
} from "lucide-react";

import { ClientAreaFundTransferUnavailableModal } from "@/components/molecules/ClientAreaFundTransferUnavailableModal";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { CLIENT_AREA_REFERRAL_ENABLED } from "@/lib/client-area-features";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaAccountPanelProps = {
  locale: AppLocale;
};

type AccountMenuItem = {
  disabled?: boolean;
  href?: string;
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
};

function AccountMenuRow({
  disabled = false,
  href,
  icon: Icon,
  label,
  onClick,
}: AccountMenuItem) {
  const className = `group flex w-full items-center gap-4 rounded-2xl bg-zinc-900/50 px-5 py-5 text-left shadow-md shadow-black/20 transition-colors sm:px-6 ${
    disabled ? "cursor-not-allowed opacity-50" : "hover:bg-[#2b2c31]"
  }`;
  const content = (
    <>
      <Icon
        aria-hidden="true"
        className="h-6 w-6 shrink-0 text-yellow-400"
        strokeWidth={1.5}
      />
      <span className="min-w-0 flex-1 truncate text-base font-bold text-white">
        {label}
      </span>
      {disabled ? (
        <Lock aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-500" />
      ) : (
        <ChevronRight
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-yellow-400"
        />
      )}
    </>
  );

  if (disabled) {
    return (
      <div aria-disabled="true" className={className}>
        {content}
      </div>
    );
  }

  if (href) {
    return (
      <Link href={href} prefetch={false} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}

export function ClientAreaAccountPanel({
  locale,
}: ClientAreaAccountPanelProps) {
  const { clientArea } = getMessages(locale);
  const accountPage = clientArea.accountPage;
  const [activeTransferModal, setActiveTransferModal] = useState<
    "deposit" | "withdrawal" | null
  >(null);

  const items: AccountMenuItem[] = [
    {
      href: resolveLocalizedHref(locale, "/client-area/account/profile"),
      icon: UserPen,
      label: accountPage.menuItems.profile,
    },
    {
      disabled: !CLIENT_AREA_REFERRAL_ENABLED,
      href: CLIENT_AREA_REFERRAL_ENABLED
        ? resolveLocalizedHref(locale, "/client-area/account/kode-referal")
        : undefined,
      icon: Users,
      label: accountPage.menuItems.referral,
    },
    {
      href: resolveLocalizedHref(
        locale,
        "/client-area/account/daily-statement",
      ),
      icon: FileClock,
      label: accountPage.menuItems.dailyStatement,
    },
    {
      icon: ArrowUpFromLine,
      label: accountPage.menuItems.withdrawal,
      onClick: () => setActiveTransferModal("withdrawal"),
    },
    {
      icon: ArrowDownToLine,
      label: accountPage.menuItems.deposit,
      onClick: () => setActiveTransferModal("deposit"),
    },
  ];

  return (
    <section aria-label={accountPage.accountCenter.servicesTitle}>
      <div className="rounded-[28px] border border-white/10 bg-zinc-950/80 p-3 sm:p-4">
        <div className="space-y-3 sm:space-y-4">
          {items.map((item) => (
            <AccountMenuRow key={item.label} {...item} />
          ))}
        </div>
      </div>

      <ClientAreaFundTransferUnavailableModal
        action={activeTransferModal ?? "deposit"}
        isOpen={activeTransferModal !== null}
        locale={locale}
        onClose={() => setActiveTransferModal(null)}
      />
    </section>
  );
}
