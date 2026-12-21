"use client";

import Image from "next/image";
import { useState } from "react";

import { ClientAreaAppDownloadModal } from "@/components/molecules/ClientAreaAppDownloadModal";
import { getAppDownloadModalCopy } from "@/lib/app-download-modal-copy";
import { getClientAreaAppStoreLinks } from "@/lib/solidGoldAppLinks";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaSidebarPromoProps = {
  locale: AppLocale;
};

/**
 * Sidebar ad ("Upgrade Akun"). The artwork already contains the copy and the
 * CTA, so the whole banner is one button that opens the app download modal
 * (real accounts are opened through the Solid Gold app).
 */
export function ClientAreaSidebarPromo({ locale }: ClientAreaSidebarPromoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const messages = getMessages(locale);
  const { googlePlayLink, appStoreLink } = getClientAreaAppStoreLinks(locale);
  const modalCopy = getAppDownloadModalCopy(locale);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={messages.clientArea.sidebar.upgradePromoLabel}
        className="block w-full cursor-pointer overflow-hidden rounded-2xl transition duration-300 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300/80"
      >
        <Image
          src="/assets/iklan-sidebar.webp"
          alt={messages.clientArea.sidebar.upgradePromoLabel}
          width={225}
          height={248}
          sizes="232px"
          className="h-auto w-full"
        />
      </button>

      <ClientAreaAppDownloadModal
        isOpen={isOpen}
        locale={locale}
        title={modalCopy.title}
        subtitle={modalCopy.subtitle}
        description={modalCopy.description}
        closeLabel={modalCopy.closeLabel}
        googlePlayLink={googlePlayLink}
        googlePlayAlt={messages.appPromoSection.googlePlayAlt}
        appStoreLink={appStoreLink}
        appStoreAlt={messages.appPromoSection.appStoreAlt}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
