"use client";

import { useState } from "react";

import { ClientAreaRegulerSectionHeader } from "@/components/molecules/ClientAreaRegulerSectionHeader";
import { ClientAreaRegulerAdvancedMiniChart } from "@/components/organisms/ClientAreaRegulerAdvancedMiniChart";
import { ClientAreaRegulerMarketWatchSection } from "@/components/organisms/ClientAreaRegulerMarketWatchSection";
import {
  CLIENT_AREA_HOME_MARKET_SYMBOLS,
  resolveClientAreaTabHref,
} from "@/components/organisms/client-area.shared";
import type { DashboardCopy } from "@/components/organisms/client-area.types";
import type { AppLocale, AppMessages } from "@/locales";

type HomeMarketSymbol = (typeof CLIENT_AREA_HOME_MARKET_SYMBOLS)[number];

type ClientAreaRegulerAdvancedChartProps = {
  copy: AppMessages["clientArea"]["homeChart"];
  miniChartEnabled?: boolean;
  locale: AppLocale;
  marketWatchCopy: DashboardCopy;
};

export function ClientAreaRegulerAdvancedChart({
  copy,
  miniChartEnabled = true,
  locale,
  marketWatchCopy,
}: ClientAreaRegulerAdvancedChartProps) {
  const [selectedSymbol, setSelectedSymbol] =
    useState<HomeMarketSymbol>(CLIENT_AREA_HOME_MARKET_SYMBOLS[0]);

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <ClientAreaRegulerSectionHeader
        title={marketWatchCopy.marketWatchTitle}
        actionHref={resolveClientAreaTabHref(locale, "market")}
        actionLabel={marketWatchCopy.viewMoreLabel}
      />

      <div className="order-2 xl:order-1">
        <ClientAreaRegulerMarketWatchSection
          locale={locale}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={(symbol) => setSelectedSymbol(symbol as HomeMarketSymbol)}
        />
      </div>

      <div className="order-1 xl:order-2">
        <ClientAreaRegulerAdvancedMiniChart
          copy={copy}
          enabled={miniChartEnabled}
          locale={locale}
          symbol={selectedSymbol}
        />
      </div>
    </section>
  );
}
