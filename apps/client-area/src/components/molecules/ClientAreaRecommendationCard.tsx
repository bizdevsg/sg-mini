import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { LiveQuoteInstrumentIcon } from "@/components/atoms/LiveQuoteInstrumentIcon";
import {
  formatSignedPercent,
  formatUsd,
  resolveSignalBadge,
} from "@/components/organisms/client-area.shared";
import type { MarketPrice } from "@/components/organisms/client-area.types";

type ClientAreaRecommendationCardProps = {
  item: MarketPrice;
  badge: string;
  badgeClass: string;
  displayCode?: string;
  icon: IconProp;
  iconClass: string;
  isSelected?: boolean;
  onClick?: () => void;
  liveTickLabel: string;
  priceLabel: string;
};

export function ClientAreaRecommendationCard({
  item,
  badge,
  badgeClass,
  displayCode,
  icon,
  iconClass,
  isSelected = false,
  onClick,
  liveTickLabel,
  priceLabel,
}: ClientAreaRecommendationCardProps) {
  const signal = item.change === null ? null : resolveSignalBadge(item.change);
  const SignalIcon = signal?.icon;
  const symbolCode = item.code ?? item.name;

  // Mobile: 2 baris (identitas + perubahan, lalu harga). Mulai sm: 1 baris ramping
  // (identitas | harga | perubahan) supaya card tidak terlalu tinggi.
  const content = (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-4 sm:gap-y-0">
      <div className="flex min-w-0 items-center gap-2.5">
        {symbolCode ? (
          <LiveQuoteInstrumentIcon symbol={symbolCode} img_variant="sm" />
        ) : (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${iconClass}`}
          >
            <FontAwesomeIcon icon={icon} />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate text-sm font-extrabold text-zinc-100">
            {item.symbol}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-zinc-500">
              {displayCode ?? symbolCode}
            </span>
            <span
              className={`rounded-full border px-1.5 py-px text-[9px] ${badgeClass}`}
            >
              {badge}
            </span>
          </div>
        </div>
      </div>

      <span
        className={`inline-flex items-center gap-1 justify-self-end rounded-full bg-white/[0.05] px-2 py-1 text-xs font-bold sm:col-start-3 sm:row-start-1 ${signal?.className ?? "text-zinc-500"}`}
      >
        {SignalIcon ? <SignalIcon className="h-3 w-3" /> : null}
        {item.change === null ? "-" : formatSignedPercent(item.change)}
      </span>

      <div className="col-span-2 flex items-end justify-between gap-3 border-t border-zinc-800/60 pt-3 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:flex-col sm:items-end sm:justify-center sm:gap-0 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
        <div className="min-w-0 sm:text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            {priceLabel}
          </p>
          <p className="whitespace-nowrap text-xl font-bold tracking-tight text-zinc-100 sm:text-lg">
            {item.bid === null ? "-" : formatUsd(item.bid)}
          </p>
        </div>

        {item.bid !== null ? (
          <span className="mb-1 inline-flex shrink-0 items-center gap-1.5 text-[10px] font-medium text-zinc-500 sm:absolute sm:right-2.5 sm:top-2.5 sm:mb-0">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 motion-reduce:animate-none"
            />
            <span className="sm:sr-only">{liveTickLabel}</span>
          </span>
        ) : null}
      </div>
    </div>
  );

  const className = `group relative w-full overflow-hidden rounded-2xl border bg-zinc-900/80 p-3.5 text-left transition-all sm:p-3 ${isSelected
    ? "border-yellow-400/70 shadow-[0_0_0_1px_rgba(250,204,21,0.18)]"
    : "border-zinc-800/80 hover:border-yellow-500/30"
    }`;

  return onClick ? (
    <button
      type="button"
      aria-pressed={isSelected}
      className={`${className} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black`}
      onClick={onClick}
    >
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
