"use client";

import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";

const MOBILE_VIEWPORT_QUERY = "(max-width: 767px)";

function subscribeMobileViewport(onChange: () => void) {
  const mediaQuery = window.matchMedia(MOBILE_VIEWPORT_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

function getMobileViewportSnapshot() {
  return window.matchMedia(MOBILE_VIEWPORT_QUERY).matches;
}

function getMobileViewportServerSnapshot() {
  return false;
}

import { AppDownloadModalTriggerButton } from "@/components/molecules/AppDownloadModalTriggerButton";
import { ClientAreaAccountMetricRow } from "@/components/molecules/ClientAreaAccountMetricRow";
import { useClientAreaProfile } from "@/components/providers/ClientAreaProfileProvider";
import type {
  AccountMode,
  AccountSnapshot,
  DashboardCopy,
} from "@/components/organisms/client-area.types";
import type { AccountSummaryState } from "@/hooks/useAccountSummary";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaAccountOverviewProps = {
  accountMode: AccountMode;
  copy: DashboardCopy;
  currentAccount: AccountSnapshot;
  isAccountMenuOpen: boolean;
  locale: AppLocale;
  onRetry: () => void;
  onSelectAccountMode: (mode: AccountMode) => void;
  onToggleAccountMode: () => void;
  summaryState: AccountSummaryState;
};

const ACCOUNT_METRICS: Array<{
  key:
    | "marginRequired"
    | "callMarginPlace"
    | "autoLiquidation"
    | "effectiveMargin"
    | "equityRatio";
  labelKey:
    | "marginRequiredLabel"
    | "callMarginPlaceLabel"
    | "autoLiquidationLabel"
    | "effectiveMarginLabel"
    | "equityRatioLabel";
}> = [
  {
    key: "marginRequired",
    labelKey: "marginRequiredLabel",
  },
  {
    key: "effectiveMargin",
    labelKey: "effectiveMarginLabel",
  },
  {
    key: "callMarginPlace",
    labelKey: "callMarginPlaceLabel",
  },
  {
    key: "equityRatio",
    labelKey: "equityRatioLabel",
  },
  {
    key: "autoLiquidation",
    labelKey: "autoLiquidationLabel",
  },
];

function MoneyValue({
  value,
  signed = false,
}: {
  value: number;
  signed?: boolean;
}) {
  const formatted = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
  const main = formatted.slice(0, -2);
  const fraction = formatted.slice(-2);
  const sign = signed ? (value >= 0 ? "+" : "-") : "";

  return (
    <>
      {sign}$ {main}
      <sup className="ml-0.5 align-super text-[0.55em] font-bold">
        {fraction}
      </sup>
    </>
  );
}

function AccountValueSkeleton({
  className = "h-6 w-32",
}: {
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`block max-w-full animate-pulse rounded-full bg-white/15 motion-reduce:animate-none ${className}`}
    />
  );
}

export function ClientAreaAccountOverview({
  accountMode,
  copy,
  currentAccount,
  isAccountMenuOpen,
  locale,
  onRetry,
  onSelectAccountMode,
  onToggleAccountMode,
  summaryState,
}: ClientAreaAccountOverviewProps) {
  const profile = useClientAreaProfile();
  const accountMetricsId = useId();
  // Default: tertutup di mobile, terbuka di desktop. Setelah user menekan toggle,
  // pilihan manualnya yang dipakai.
  const isMobileViewport = useSyncExternalStore(
    subscribeMobileViewport,
    getMobileViewportSnapshot,
    getMobileViewportServerSnapshot,
  );
  const [manualAccountMetricsOpen, setManualAccountMetricsOpen] = useState<
    boolean | null
  >(null);
  const areAccountMetricsOpen = manualAccountMetricsOpen ?? !isMobileViewport;
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const summary = summaryState.status === "ready" ? summaryState.account : null;
  const isLoading = summaryState.status === "loading";
  const messages = getMessages(locale).clientArea.accountOverview;
  const floatingPl = summary?.floatingPl ?? null;
  // Keep the mode selector available, but hide empty figures when no Real account exists.
  const hasNoRealAccount =
    summaryState.status === "unavailable" && accountMode === "real";
  const shouldShowAccountMetrics =
    summaryState.status === "loading" || summaryState.status === "ready";
  const accountOptions = [
    {
      accountId:
        profile.accountIds.demo ??
        (accountMode === "demo" ? summary?.accountId : null),
      label: copy.demoAccount.typeLabel,
      mode: "demo" as const,
    },
    {
      accountId:
        profile.accountIds.real ??
        (accountMode === "real" ? summary?.accountId : null),
      label: copy.realAccount.typeLabel,
      mode: "real" as const,
    },
  ];
  const activeAccountId =
    accountOptions.find((option) => option.mode === accountMode)?.accountId ??
    null;

  return (
    <div aria-busy={isLoading}>
      {isLoading ? (
        <span className="sr-only" role="status" aria-live="polite">
          {messages.loading}
        </span>
      ) : null}
      <div className="relative h-fit rounded-[28px] border border-yellow-400 bg-black bg-[url('/assets/BALANCE-CARD-HOME-DESKTOP.webp')] bg-cover bg-center p-5 text-white">
        <button
          type="button"
          aria-controls={accountMetricsId}
          aria-expanded={areAccountMetricsOpen}
          onClick={() => setManualAccountMetricsOpen(!areAccountMetricsOpen)}
          className="absolute -right-px -top-px z-10 flex items-center gap-2 rounded-bl-[28px] rounded-tr-[28px] border-b border-l border-yellow-400 bg-black pb-2 pl-2 pr-0 pt-0 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-full top-0 h-5 w-5"
            style={{
              background:
                "radial-gradient(circle at 0 100%, transparent 19px, #facc15 19px, #facc15 20px, #000 20px)",
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-full h-5 w-5"
            style={{
              background:
                "radial-gradient(circle at 0 100%, transparent 19px, #facc15 19px, #facc15 20px, #000 20px)",
            }}
          />
          <div className="flex items-center rounded-full border border-yellow-400 bg-gradient-to-b from-yellow-300 to-orange-400 py-1 px-1 text-left text-xs font-extrabold leading-tight text-black">
            <div className="bg-black rounded-full w-7 h-7 flex items-center justify-center">
              <X className="text-white stroke-3 h-4 w-4" />
            </div>
            <p className="text-center text-wrap max-w-20">Account Summary</p>
          </div>
        </button>

        <div className="relative w-fit">
          <button
            type="button"
            aria-expanded={isAccountMenuOpen}
            aria-haspopup="menu"
            onClick={onToggleAccountMode}
            className="flex items-center gap-4 rounded-full bg-linear-to-b from-orange-700 to-orange-800 px-3 py-1.5 text-xxs font-extrabold uppercase tracking-tight text-white shadow-lg"
          >
            {currentAccount.typeLabel}
            <ChevronRight
              aria-hidden="true"
              className={`h-3.5 w-3.h-3.5 transition-transform duration-300 motion-reduce:transition-none ${isAccountMenuOpen ? "rotate-90" : "rotate-270"}`}
              strokeWidth={3}
            />
          </button>

          <div
            aria-hidden={!isAccountMenuOpen}
            inert={!isAccountMenuOpen}
            role="menu"
            className={`absolute left-0 top-[calc(100%+0.5rem)] z-20 w-64 max-w-[calc(100vw-4rem)] origin-top-left rounded-2xl border border-white/10 bg-zinc-950 p-2 text-white shadow-2xl transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none ${
              isAccountMenuOpen
                ? "visible pointer-events-auto translate-y-0 scale-100 opacity-100"
                : "invisible pointer-events-none -translate-y-2 scale-95 opacity-0"
            }`}
          >
            <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
              {messages.availableAccounts}
            </p>
            <div className="space-y-1">
              {accountOptions.map((option) => {
                const isActive = accountMode === option.mode;
                const isAvailable = Boolean(option.accountId);

                return (
                  <button
                    key={option.mode}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    disabled={!isAvailable}
                    onClick={() => onSelectAccountMode(option.mode)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                      isActive
                        ? "border-yellow-400/50 bg-yellow-400/10"
                        : "border-transparent hover:border-white/10 hover:bg-white/5"
                    } disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-transparent disabled:hover:bg-transparent`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                        option.mode === "demo"
                          ? "bg-green-500/50 text-green-100"
                          : "bg-yellow-400/15 text-yellow-100"
                      }`}
                    >
                      {option.mode === "demo" ? "D" : "R"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-white">
                        {option.label}
                      </span>
                      <span className="block truncate text-[11px] text-zinc-400">
                        {option.accountId ?? messages.unavailableAccount}
                      </span>
                    </span>
                    {isActive ? (
                      <Check className="h-4 w-4 shrink-0 text-yellow-400" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-2 truncate text-xl font-extrabold leading-none text-white">
          {activeAccountId ?? messages.unavailableAccount}
        </p>

        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <div className="min-w-0">
            {hasNoRealAccount ? null : (
              <>
                <span className="block text-xs font-bold uppercase text-zinc-400">
                  {messages.balanceLabel}
                </span>
                <div className="mt-1 flex items-center gap-4">
                  <span className="text-2xl font-black leading-tight text-white">
                    {isLoading ? (
                      <AccountValueSkeleton className="h-9 w-40" />
                    ) : isBalanceHidden ? (
                      "$ ••••••"
                    ) : summary?.balance == null ? (
                      messages.emptyValue
                    ) : (
                      <MoneyValue value={summary.balance} />
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label={
                      isBalanceHidden
                        ? messages.showBalanceLabel
                        : messages.hideBalanceLabel
                    }
                    aria-pressed={isBalanceHidden}
                    onClick={() => setIsBalanceHidden((hidden) => !hidden)}
                    className="shrink-0 text-yellow-400"
                  >
                    {isBalanceHidden ? (
                      <EyeOff aria-hidden="true" className="h-6 w-6" />
                    ) : (
                      <Eye aria-hidden="true" className="h-6 w-6" />
                    )}
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-4">
                  <div className="min-w-0">
                    <span className="block text-xs font-bold uppercase text-zinc-400">
                      {messages.floatingPlLabel}
                    </span>
                    <span
                      className={`mt-1 flex items-center gap-1 text-base font-black leading-tight ${
                        floatingPl === null || isLoading || isBalanceHidden
                          ? "text-white"
                          : floatingPl >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                      }`}
                    >
                      {isLoading ? (
                        <AccountValueSkeleton className="h-6 w-28" />
                      ) : isBalanceHidden ? (
                        "$ ••••••"
                      ) : floatingPl === null ? (
                        messages.emptyValue
                      ) : (
                        <>
                          {floatingPl >= 0 ? (
                            <ArrowUp
                              aria-hidden="true"
                              className="h-5 w-5 shrink-0"
                              strokeWidth={3}
                            />
                          ) : (
                            <ArrowDown
                              aria-hidden="true"
                              className="h-5 w-5 shrink-0"
                              strokeWidth={3}
                            />
                          )}
                          <MoneyValue value={floatingPl} signed />
                        </>
                      )}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-bold uppercase text-zinc-400">
                      {messages.equityLabel}
                    </span>
                    <span className="mt-1 block text-base font-black leading-tight text-white">
                      {isLoading ? (
                        <AccountValueSkeleton className="h-6 w-28" />
                      ) : isBalanceHidden ? (
                        "$ ••••••"
                      ) : summary?.equity == null ? (
                        messages.emptyValue
                      ) : (
                        <MoneyValue value={summary.equity} />
                      )}
                    </span>
                  </div>
                </div>
              </>
            )}
            {summaryState.status === "error" ? (
              <p className="flex items-center justify-between gap-3 rounded-xl bg-white/60 px-3 py-2 text-xs font-semibold text-red-700">
                <span>{messages.error}</span>
                <button
                  type="button"
                  onClick={onRetry}
                  className="cursor-pointer rounded-full bg-black px-3 py-1 text-[11px] font-bold text-yellow-400 transition hover:bg-zinc-800"
                >
                  {messages.retry}
                </button>
              </p>
            ) : null}
            {hasNoRealAccount ? (
              <div
                role="note"
                className="m-0 space-y-2 rounded-xl border border-amber-500/40 bg-white/70 px-3 py-3 text-neutral-900"
              >
                <p className="text-sm font-extrabold">
                  {messages.realAccountDisclaimerTitle}
                </p>
                <p className="text-sm font-medium leading-6 text-neutral-700">
                  {messages.realAccountDisclaimerBody}
                </p>
                <AppDownloadModalTriggerButton
                  locale={locale}
                  label={messages.openRealAccountCta}
                  variant="dark"
                  size="sm"
                  className="w-full !px-4 !text-sm"
                />
              </div>
            ) : null}
            {summaryState.status === "unavailable" && !hasNoRealAccount ? (
              <p className="rounded-xl bg-white/60 px-3 py-2 text-xs font-semibold text-neutral-800">
                {messages.unavailable}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {shouldShowAccountMetrics ? (
        <div
          aria-hidden={!areAccountMetricsOpen}
          inert={!areAccountMetricsOpen}
          className={`grid transition-[grid-template-rows] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            areAccountMetricsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
        {/* Isi menempel ke bawah: saat tinggi mengecil, panel ikut tergulung naik
            ke balik kartu saldo (bukan sekadar memudar). */}
        <div className="flex min-h-0 flex-col justify-end overflow-hidden">
        <div
          className="relative mt-3 shrink-0 rounded-[28px] border border-yellow-400 bg-black bg-[url('/assets/BALANCE-CARD-HOME-DESKTOP.webp')] bg-cover bg-center p-5 text-white"
          id={accountMetricsId}
        >
          <h2 className="text-sm font-extrabold uppercase text-white">
            {messages.accountMetricsTitle}
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 font-semibold">
            {ACCOUNT_METRICS.map((metric, index) => {
              const isLast = index === ACCOUNT_METRICS.length - 1;
              const rawValue = summary?.[metric.key];

              return (
                <ClientAreaAccountMetricRow
                  key={metric.key}
                  className={isLast ? "col-span-2" : undefined}
                  label={messages[metric.labelKey]}
                  valueClassName={isLast ? "text-yellow-400" : "text-white"}
                  value={
                    isLoading ? (
                      <AccountValueSkeleton className="h-5 w-24 sm:w-28" />
                    ) : rawValue === null || rawValue === undefined ? (
                      messages.emptyValue
                    ) : metric.key === "equityRatio" ? (
                      `$ ${rawValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`
                    ) : (
                      <MoneyValue value={rawValue} />
                    )
                  }
                />
              );
            })}
          </div>
        </div>
        </div>
        </div>
      ) : null}
    </div>
  );
}
