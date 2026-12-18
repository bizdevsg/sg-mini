"use client";

import { useEffect, useMemo, useState } from "react";

import { ClientAreaRegulerActionModal } from "@/components/molecules/ClientAreaRegulerActionModal";
import { ClientAreaRegulerFundTransferUnavailableModal } from "@/components/molecules/ClientAreaRegulerFundTransferUnavailableModal";
import { useClientAreaAccountMode } from "@/components/providers/ClientAreaRegulerAccountModeProvider";
import { ClientAreaRegulerHomePanel } from "@/components/organisms/ClientAreaRegulerHomePanel";
import { ClientAreaRegulerShell } from "@/components/organisms/ClientAreaRegulerShell";
import { useBannerRecords } from "@/hooks/useBannerRecords";
import type { BannerApiRecord } from "@/lib/banner";
import {
  buildClientAreaHeroSlides,
  getClientAreaAccountModeData,
  getDashboardCopy,
  getQuickActionIconMap,
} from "@/components/organisms/client-area.shared";
import type {
  AccountMode,
  ActionId,
  BreakingNewsItem,
  ClientAreaBannerRecord,
} from "@/components/organisms/client-area.types";
import type { EconomicCalendarEvent } from "@/lib/economic-calendar.shared";
import type { MarketSignalRecord } from "@/lib/market-signal";
import type { TikTokVideo } from "@/lib/tiktok-video.shared";
import { getMessages } from "@/locales";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerDashboardProps = {
  breakingNews?: BreakingNewsItem[];
  economicCalendarEvents?: EconomicCalendarEvent[];
  initialBanners?: ClientAreaBannerRecord[];
  locale: AppLocale;
  marketSignals?: MarketSignalRecord[];
  tikTokVideo: TikTokVideo;
};

export function ClientAreaRegulerDashboard({
  breakingNews,
  economicCalendarEvents = [],
  initialBanners = [],
  locale,
  marketSignals = [],
  tikTokVideo,
}: ClientAreaRegulerDashboardProps) {
  const messages = getMessages(locale);
  const clientArea = messages.clientArea;
  const bannerDetailLabel = messages.promoDetailPage.breadcrumb;
  const copy = getDashboardCopy(locale);
  const quickActionIconMap = getQuickActionIconMap();
  const normalizedInitialBanners = useMemo(
    () =>
      initialBanners.map<BannerApiRecord>((banner) => ({
        ...banner,
        slug: banner.slug ?? "",
        title: "",
        excerpt: "",
        content: "",
      })),
    [initialBanners],
  );
  const resolvedBanners = useBannerRecords(normalizedInitialBanners);
  const heroSlides = buildClientAreaHeroSlides(copy, resolvedBanners, locale);
  const { accountMode, setAccountMode } = useClientAreaAccountMode();
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ActionId | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setCurrentSlide((current) => (current + 1) % heroSlides.length);
    }, 6000);

    return () => {
      window.clearInterval(slideTimer);
    };
  }, [heroSlides.length]);

  const { currentAccount } = getClientAreaAccountModeData(copy, accountMode);

  const handleSelectAccountMode = (mode: AccountMode) => {
    setAccountMode(mode);
    setIsAccountMenuOpen(false);
  };

  return (
    <ClientAreaRegulerShell
      activeTab="home"
      breakingNews={breakingNews}
      locale={locale}
      modal={
        activeModal ? (
          activeModal === "deposit" || activeModal === "withdraw" ? (
            <ClientAreaRegulerFundTransferUnavailableModal
              action={activeModal === "deposit" ? "deposit" : "withdrawal"}
              isOpen
              locale={locale}
              onClose={() => setActiveModal(null)}
            />
          ) : (
            <ClientAreaRegulerActionModal
              actionId={activeModal}
              copy={copy}
              locale={locale}
              onClose={() => setActiveModal(null)}
            />
          )
        ) : null
      }
    >
      <ClientAreaRegulerHomePanel
        clientArea={clientArea}
        copy={copy}
        heroSlides={heroSlides}
        currentSlide={currentSlide}
        detailLabel={bannerDetailLabel}
        setCurrentSlide={setCurrentSlide}
        currentAccount={currentAccount}
        accountMode={accountMode}
        isAccountMenuOpen={isAccountMenuOpen}
        setIsAccountMenuOpen={setIsAccountMenuOpen}
        onSelectAccountMode={handleSelectAccountMode}
        quickActionIconMap={quickActionIconMap}
        onActionClick={setActiveModal}
        economicCalendarEvents={economicCalendarEvents}
        locale={locale}
        marketSignals={marketSignals}
        tikTokVideo={tikTokVideo}
      />
    </ClientAreaRegulerShell>
  );
}
