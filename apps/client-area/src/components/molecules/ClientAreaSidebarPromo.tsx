"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ClientAreaAppDownloadModal } from "@/components/molecules/ClientAreaAppDownloadModal";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { getAppDownloadModalCopy } from "@/lib/app-download-modal-copy";
import { CLIENT_AREA_REFERRAL_ENABLED } from "@/lib/client-area-features";
import { getClientAreaAppStoreLinks } from "@/lib/solidGoldAppLinks";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaSidebarPromoProps = {
  locale: AppLocale;
};

// The referral banner only exists while the referral feature is switched on;
// with one slide there are no dots and nothing rotates.
const SLIDE_COUNT = CLIENT_AREA_REFERRAL_ENABLED ? 2 : 1;
const SLIDE_INTERVAL_MS = 6000;

const SLIDE_BASE_CLASS =
  "col-start-1 row-start-1 block w-full self-center overflow-hidden rounded-2xl transition-[opacity,filter] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300/80 motion-reduce:transition-none";

function getSlideClass(isActive: boolean) {
  return `${SLIDE_BASE_CLASS} ${
    isActive
      ? "opacity-100 hover:brightness-110"
      : "pointer-events-none opacity-0"
  }`;
}

/**
 * Sidebar ads that take turns. The artwork already contains the copy and the
 * CTA, so each banner is a single target:
 * 1. "Buka Akun Live" opens the app download modal (real accounts are opened
 *    through the Solid Gold app).
 * 2. "Undang Teman Pakai Kodemu" goes to the referral registration page.
 */
export function ClientAreaSidebarPromo({ locale }: ClientAreaSidebarPromoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const messages = getMessages(locale);
  const { googlePlayLink, appStoreLink } = getClientAreaAppStoreLinks(locale);
  const modalCopy = getAppDownloadModalCopy(locale);

  useEffect(() => {
    if (SLIDE_COUNT < 2 || isPaused || isOpen) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % SLIDE_COUNT);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [isPaused, isOpen, activeSlide]);

  return (
    <>
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        // Only keyboard focus pauses the rotation. After a mouse click on a dot
        // the button keeps focus, which used to freeze the carousel for good.
        onFocus={(event) => {
          if (event.target.matches(":focus-visible")) setIsPaused(true);
        }}
        onBlur={() => setIsPaused(false)}
      >
        <div className="grid">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label={messages.clientArea.sidebar.upgradePromoLabel}
            aria-hidden={activeSlide !== 0}
            inert={activeSlide !== 0}
            className={`${getSlideClass(activeSlide === 0)} cursor-pointer`}
          >
            <Image
              src="/assets/iklan-sidebar.png"
              alt={messages.clientArea.sidebar.upgradePromoLabel}
              width={450}
              height={496}
              sizes="232px"
              className="h-auto w-full"
            />
          </button>

          {CLIENT_AREA_REFERRAL_ENABLED ? (
            <Link
              href={resolveLocalizedHref(
                locale,
                "/client-area/account/kode-referal/daftar",
              )}
              prefetch={false}
              aria-label={messages.clientArea.sidebar.referralPromoLabel}
              aria-hidden={activeSlide !== 1}
              inert={activeSlide !== 1}
              className={getSlideClass(activeSlide === 1)}
            >
              <Image
                src="/assets/iklan-sidebar-2.webp"
                alt={messages.clientArea.sidebar.referralPromoLabel}
                width={450}
                height={540}
                sizes="232px"
                className="h-auto w-full"
              />
            </Link>
          ) : null}
        </div>

        {SLIDE_COUNT > 1 ? (
          <div className="mt-2 flex justify-center gap-1.5">
            {Array.from({ length: SLIDE_COUNT }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActiveSlide(index)}
                aria-label={`${index + 1} / ${SLIDE_COUNT}`}
                aria-current={activeSlide === index ? "true" : undefined}
                className={`h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${
                  activeSlide === index
                    ? "w-5 bg-yellow-400"
                    : "w-1.5 bg-white/25 hover:bg-white/45"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>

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
