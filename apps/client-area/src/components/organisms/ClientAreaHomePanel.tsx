"use client";

import type { LucideIcon } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

import { ClientAreaQuickActionsGrid } from "@/components/molecules/ClientAreaQuickActionsGrid";
import { ClientAreaTikTokEmbed } from "@/components/molecules/ClientAreaTikTokEmbed";
import { ClientAreaAccountOverview } from "@/components/organisms/ClientAreaAccountOverview";
import { ClientAreaAdvancedChart } from "@/components/organisms/ClientAreaAdvancedChart";
import { ClientAreaEconomicCalendarSection } from "@/components/organisms/ClientAreaEconomicCalendarSection";
import { ClientAreaMarketInsightSection } from "@/components/organisms/ClientAreaMarketInsightSection";
import { ClientAreaTransactionsView } from "@/components/organisms/ClientAreaTransactionsView";
import type {
  AccountMode,
  AccountSnapshot,
  ActionId,
  ClientAreaHeroSlide,
  DashboardCopy,
} from "@/components/organisms/client-area.types";
import { useLiveAccountSummary } from "@/hooks/useLiveAccountSummary";
import type { EconomicCalendarEvent } from "@/lib/economic-calendar.shared";
import type { MarketSignalRecord } from "@/lib/market-signal";
import type { TikTokVideo } from "@/lib/tiktok-video.shared";
import type { AppLocale, AppMessages } from "@/locales";

type ClientAreaHomePanelProps = {
  accountMode: AccountMode;
  clientArea: AppMessages["clientArea"];
  copy: DashboardCopy;
  currentAccount: AccountSnapshot;
  currentSlide: number;
  detailLabel: string;
  economicCalendarEvents: EconomicCalendarEvent[];
  heroSlides: ClientAreaHeroSlide[];
  isAccountMenuOpen: boolean;
  locale: AppLocale;
  marketSignals: MarketSignalRecord[];
  onActionClick: (actionId: ActionId) => void;
  onSelectAccountMode: (mode: AccountMode) => void;
  quickActionIconMap: Record<ActionId, LucideIcon>;
  setCurrentSlide: Dispatch<SetStateAction<number>>;
  setIsAccountMenuOpen: Dispatch<SetStateAction<boolean>>;
  tikTokVideo: TikTokVideo;
};

export function ClientAreaHomePanel({
  accountMode,
  clientArea,
  copy,
  currentAccount,
  economicCalendarEvents,
  isAccountMenuOpen,
  locale,
  marketSignals,
  onActionClick,
  onSelectAccountMode,
  quickActionIconMap,
  setIsAccountMenuOpen,
  tikTokVideo,
}: ClientAreaHomePanelProps) {
  // One fetch feeds both card instances (mobile and desktop layouts).
  const { state: summaryState, retry: retrySummary } =
    useLiveAccountSummary(accountMode);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(288px,0.8fr)] xl:items-start xl:gap-y-4">
      <div className="order-1 min-w-0 xl:order-none xl:col-start-2 xl:row-start-1">
        <ClientAreaAccountOverview
          accountMode={accountMode}
          copy={copy}
          currentAccount={currentAccount}
          isAccountMenuOpen={isAccountMenuOpen}
          locale={locale}
          onRetry={retrySummary}
          summaryState={summaryState}
          onSelectAccountMode={onSelectAccountMode}
          onToggleAccountMode={() => setIsAccountMenuOpen((open) => !open)}
        />
      </div>

      <div className="order-3 min-w-0 xl:order-none xl:col-start-2 xl:row-start-2">
        <ClientAreaEconomicCalendarSection
          copy={copy}
          events={economicCalendarEvents}
          locale={locale}
        />
      </div>

      <div className="order-4 min-w-0 sm:mx-auto sm:w-full sm:max-w-[20rem] xl:order-none xl:col-start-2 xl:row-start-3 xl:mx-0 xl:max-w-none">
        <ClientAreaTikTokEmbed
          copy={clientArea.homeTikTok}
          video={tikTokVideo}
        />
      </div>

      <div className="order-2 flex min-w-0 flex-col gap-6 xl:order-none xl:col-start-1 xl:row-span-3 xl:row-start-1">
        {/* <ClientAreaHeroSlideshow
          slides={heroSlides}
          currentSlide={currentSlide}
          detailLabel={detailLabel}
          setCurrentSlide={setCurrentSlide}
        /> */}

        <div className="order-1 xl:order-none">
          <ClientAreaAdvancedChart
            copy={clientArea.homeChart}
            locale={locale}
            marketWatchCopy={copy}
            miniChartEnabled={summaryState.status !== "loading"}
          />
        </div>

        <div className="order-4 xl:order-none">
          <ClientAreaQuickActionsGrid
            clientArea={clientArea}
            locale={locale}
            onActionClick={onActionClick}
            quickActionIconMap={quickActionIconMap}
          />
        </div>

        <div className="order-2 xl:order-none">
          <ClientAreaTransactionsView
            listOnly
            locale={locale}
            onShowAllTransactions={() => {}}
          />
        </div>

        <div className="order-3 xl:order-none">
          <ClientAreaMarketInsightSection
            copy={copy}
            items={marketSignals}
            locale={locale}
          />
        </div>
      </div>
    </div>
  );
}
