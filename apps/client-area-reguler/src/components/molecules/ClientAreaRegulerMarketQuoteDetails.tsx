import { ArrowDown, ArrowUp, Clock4 } from "lucide-react";

import { ClientAreaRegulerMarketMetricItem } from "@/components/atoms/ClientAreaRegulerMarketMetricItem";
import { ClientAreaRegulerMarketStatItem } from "@/components/atoms/ClientAreaRegulerMarketStatItem";
import type { AppMessages } from "@/locales";

type MarketMetrics = {
  buy: string;
  high: string;
  low: string;
  open: string;
  sell: string;
  time: string;
};

type ClientAreaRegulerMarketQuoteDetailsProps = {
  containerClassName: string;
  directionClassName: string;
  fieldLabels: AppMessages["liveQuoteTable"]["fields"];
  metrics: MarketMetrics;
};

export function ClientAreaRegulerMarketQuoteDetails({
  containerClassName,
  directionClassName,
  fieldLabels,
  metrics,
}: ClientAreaRegulerMarketQuoteDetailsProps) {
  return (
    <div className="relative">
      <div className="grid grid-cols-2 gap-2">
        <ClientAreaRegulerMarketMetricItem
          valuePrefix={
            <ArrowUp
              aria-hidden="true"
              className={directionClassName}
              size={21}
            />
          }
          label={fieldLabels.buy}
          value={metrics.buy}
          labelClassName={directionClassName}
          valueClassName="text-zinc-50"
          containerClassName={containerClassName}
        />

        <ClientAreaRegulerMarketMetricItem
          valuePrefix={
            <ArrowDown
              aria-hidden="true"
              className={directionClassName}
              size={21}
            />
          }
          label={fieldLabels.sell}
          value={metrics.sell}
          labelClassName={directionClassName}
          valueClassName="text-zinc-50"
          containerClassName={containerClassName}
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:text-base">
        <ClientAreaRegulerMarketStatItem
          label={fieldLabels.high}
          value={metrics.high}
        />
        <ClientAreaRegulerMarketStatItem
          label={fieldLabels.low}
          value={metrics.low}
        />
        <ClientAreaRegulerMarketStatItem
          label={fieldLabels.open}
          value={metrics.open}
        />
        <ClientAreaRegulerMarketStatItem
          label={
            <Clock4
              aria-label={fieldLabels.time}
              className="h-5 w-5 text-zinc-400"
            />
          }
          value={metrics.time}
        />
      </div>
    </div>
  );
}
