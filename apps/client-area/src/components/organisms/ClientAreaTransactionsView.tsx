"use client";

import { useMemo, useState } from "react";

import { useClientAreaAccountMode } from "@/components/providers/ClientAreaAccountModeProvider";
import { getDashboardCopy } from "@/components/organisms/client-area.shared";
import { toPositionItem } from "@/components/organisms/client-area-open-positions";
import { toTradeHistoryItem } from "@/components/organisms/client-area-trade-history";
import { ClientAreaTransactionsPanel } from "@/components/organisms/ClientAreaTransactionsPanel";
import { useLiveAccountSummary } from "@/hooks/useLiveAccountSummary";
import { useTradeHistory } from "@/hooks/useTradeHistory";
import type { AppLocale } from "@/locales";

type ClientAreaTransactionsViewProps = {
  filterSymbol?: string | null;
  /** Hanya daftar posisi terbuka (tanpa header, ringkasan, tab, dan riwayat). */
  listOnly?: boolean;
  locale: AppLocale;
  onShowAllTransactions: () => void;
};

function normalizeTransactionSymbol(value: string) {
  return value.trim().toUpperCase().replace(/_BBJ$/, "");
}

// Urut per produk (A-Z), lalu yang terbaru di atas. Tanggal dari API berbentuk
// "YYYY-MM-DD ...", jadi cukup dibandingkan sebagai teks.
function compareByProductThenDate(
  leftProduct: string,
  leftDate: string,
  rightProduct: string,
  rightDate: string,
) {
  return (
    leftProduct.localeCompare(rightProduct) || rightDate.localeCompare(leftDate)
  );
}

export function ClientAreaTransactionsView({
  filterSymbol = null,
  listOnly = false,
  locale,
  onShowAllTransactions,
}: ClientAreaTransactionsViewProps) {
  const copy = getDashboardCopy(locale);
  const { accountMode } = useClientAreaAccountMode();
  const { state, retry } = useLiveAccountSummary(accountMode);
  // The total is the sum of the rows: each row's P/L follows the live price
  // feed, while the account stream's own total can lag behind it.
  const accountFloating = null;
  const allPositions = useMemo(
    () =>
      state.status === "ready"
        ? state.positions
            .toSorted((left, right) =>
              compareByProductThenDate(
                left.productName,
                `${left.orderDate ?? ""} ${left.time ?? ""}`,
                right.productName,
                `${right.orderDate ?? ""} ${right.time ?? ""}`,
              ),
            )
            .map((position) => toPositionItem(position, locale))
        : [],
    [locale, state],
  );
  const normalizedFilter = filterSymbol
    ? normalizeTransactionSymbol(filterSymbol)
    : null;
  const positions = useMemo(
    () =>
      normalizedFilter
        ? allPositions.filter(
            (item) =>
              normalizeTransactionSymbol(item.symbol) === normalizedFilter,
          )
        : allPositions,
    [allPositions, normalizedFilter],
  );

  // Switching Demo/Real or instrument filter starts again at page 0.
  const [historyPageState, setHistoryPageState] = useState({
    filter: normalizedFilter,
    mode: accountMode,
    page: 0,
  });
  const historyPage =
    historyPageState.mode === accountMode &&
    historyPageState.filter === normalizedFilter
      ? historyPageState.page
      : 0;
  const { state: historyState, retry: retryHistory } = useTradeHistory(
    accountMode,
    historyPage,
    !listOnly,
  );
  // A liquidation row gets its real P/L, fee and VAT from the summary's settled
  // positions (same id); other rows and unmatched ids keep "-".
  const transactionHistory = useMemo(() => {
    if (historyState.status !== "ready") {
      return [];
    }

    const settledById = new Map(
      (state.status === "ready" ? state.settled : []).map((item) => [
        item.id,
        item,
      ]),
    );

    const items = historyState.items
      .toSorted((left, right) =>
        compareByProductThenDate(
          left.product,
          left.executedAt ?? "",
          right.product,
          right.executedAt ?? "",
        ),
      )
      .map((card) =>
        toTradeHistoryItem(card, settledById.get(card.id), locale),
      );

    return normalizedFilter
      ? items.filter(
          (item) =>
            normalizeTransactionSymbol(item.symbol) === normalizedFilter,
        )
      : items;
  }, [historyState, locale, normalizedFilter, state]);

  return (
    <div id="transactions" className="scroll-mt-24">
      <ClientAreaTransactionsPanel
        accountFloating={accountFloating}
        copy={copy}
        hasNextHistory={historyState.status === "ready" && historyState.hasNext}
        historyPage={historyPage}
        historyStatus={historyState.status}
        listOnly={listOnly}
        locale={locale}
        onHistoryPageChange={(page) =>
          setHistoryPageState({
            filter: normalizedFilter,
            mode: accountMode,
            page,
          })
        }
        onRetryHistory={retryHistory}
        onRetryPositions={retry}
        onShowAllTransactions={onShowAllTransactions}
        positions={positions}
        positionsStatus={state.status}
        transactionFilter={filterSymbol}
        transactionHistory={transactionHistory}
      />
    </div>
  );
}
