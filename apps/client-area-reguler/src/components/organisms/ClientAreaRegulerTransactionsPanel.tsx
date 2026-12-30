"use client";

import { useState } from "react";

import { ClientAreaRegulerTransactionNotice } from "@/components/atoms/ClientAreaRegulerTransactionNotice";
import { ClientAreaRegulerTransactionEmptyState } from "@/components/molecules/ClientAreaRegulerTransactionEmptyState";
import { ClientAreaRegulerTransactionPagination } from "@/components/molecules/ClientAreaRegulerTransactionPagination";
import { ClientAreaRegulerTransactionSummary } from "@/components/molecules/ClientAreaRegulerTransactionSummary";
import { ClientAreaRegulerTradeHistoryRow } from "@/components/molecules/ClientAreaRegulerTradeHistoryRow";
import { ClientAreaRegulerTransactionRow } from "@/components/molecules/ClientAreaRegulerTransactionRow";
import {
  ClientAreaRegulerTransactionsHeader,
  type ClientAreaTransactionTab,
} from "@/components/molecules/ClientAreaRegulerTransactionsHeader";
import type {
  DashboardCopy,
  PositionItem,
  TransactionHistoryItem,
} from "@/components/organisms/client-area.types";
import { getMessages, type AppLocale } from "@/locales";

type LoadStatus = "loading" | "ready" | "unavailable" | "error";

type ClientAreaRegulerTransactionsPanelProps = {
  copy: DashboardCopy;
  hasNextHistory: boolean;
  historyPage: number;
  historyStatus: LoadStatus;
  locale: AppLocale;
  onHistoryPageChange: (page: number) => void;
  onRetryHistory: () => void;
  onRetryPositions: () => void;
  onShowAllTransactions: () => void;
  positions: PositionItem[];
  positionsStatus: LoadStatus;
  transactionFilter?: string | null;
  transactionHistory: TransactionHistoryItem[];
};

export function ClientAreaRegulerTransactionsPanel({
  copy,
  hasNextHistory,
  historyPage,
  historyStatus,
  locale,
  onHistoryPageChange,
  onRetryHistory,
  onRetryPositions,
  onShowAllTransactions,
  positions,
  positionsStatus,
  transactionFilter,
  transactionHistory,
}: ClientAreaRegulerTransactionsPanelProps) {
  const [activeTab, setActiveTab] = useState<ClientAreaTransactionTab>("open");
  const transactionMessages = getMessages(locale).clientArea.marketTransactions;
  const labels = transactionMessages.panel;

  return (
    <div className="space-y-5 rounded-3xl border border-zinc-800 bg-zinc-900/40 p-4 sm:p-6">
      <ClientAreaRegulerTransactionsHeader
        activeTab={activeTab}
        allTransactionsLabel={transactionMessages.allTransactionsLabel}
        description={labels.description}
        onShowAllTransactions={onShowAllTransactions}
        onTabChange={setActiveTab}
        tabLabels={labels.tabs}
        title={copy.transactionTitle}
        transactionFilter={transactionFilter}
      />

      <ClientAreaRegulerTransactionSummary
        buySellLabel={labels.buySell}
        positions={positions}
        status={positionsStatus}
        totalFloatingLabel={labels.totalFloating}
        totalPositionsLabel={labels.totalPositions}
      />

      <div className="border border-zinc-500/20 p-4 rounded-lg">
        {activeTab === "open" ? (
          <div className="space-y-4">
            <div className="space-y-3">
              {positionsStatus === "ready"
                ? positions.map((item) => (
                    <ClientAreaRegulerTransactionRow
                      key={item.id}
                      item={item}
                      locale={locale}
                    />
                  ))
                : null}

              {positionsStatus === "ready" && positions.length === 0 ? (
                <ClientAreaRegulerTransactionEmptyState
                  actionLabel={
                    transactionFilter
                      ? transactionMessages.allTransactionsLabel
                      : undefined
                  }
                  imageAlt={labels.emptyImageAlt}
                  message={labels.positionsEmpty}
                  onAction={
                    transactionFilter ? onShowAllTransactions : undefined
                  }
                  title={labels.emptyTitle}
                />
              ) : null}
              {positionsStatus === "loading" ? (
                <ClientAreaRegulerTransactionNotice>
                  {labels.positionsLoading}
                </ClientAreaRegulerTransactionNotice>
              ) : null}
              {positionsStatus === "unavailable" ? (
                <ClientAreaRegulerTransactionNotice>
                  {labels.unavailable}
                </ClientAreaRegulerTransactionNotice>
              ) : null}
              {positionsStatus === "error" ? (
                <ClientAreaRegulerTransactionNotice
                  actionLabel={labels.retry}
                  onAction={onRetryPositions}
                  tone="error"
                >
                  {labels.positionsError}
                </ClientAreaRegulerTransactionNotice>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {historyStatus === "loading" ? (
              <ClientAreaRegulerTransactionNotice>
                {labels.historyLoading}
              </ClientAreaRegulerTransactionNotice>
            ) : null}
            {historyStatus === "unavailable" ? (
              <ClientAreaRegulerTransactionNotice>
                {labels.unavailable}
              </ClientAreaRegulerTransactionNotice>
            ) : null}
            {historyStatus === "error" ? (
              <ClientAreaRegulerTransactionNotice
                actionLabel={labels.retry}
                onAction={onRetryHistory}
                tone="error"
              >
                {labels.historyError}
              </ClientAreaRegulerTransactionNotice>
            ) : null}

            {historyStatus === "ready"
              ? transactionHistory.map((item) => (
                  <ClientAreaRegulerTradeHistoryRow
                    key={item.id}
                    item={item}
                    locale={locale}
                  />
                ))
              : null}

            {historyStatus === "ready" && transactionHistory.length === 0 ? (
              <ClientAreaRegulerTransactionNotice>
                {labels.historyEmpty}
              </ClientAreaRegulerTransactionNotice>
            ) : null}

            <ClientAreaRegulerTransactionPagination
              hasNextPage={hasNextHistory}
              nextLabel={labels.next}
              onPageChange={onHistoryPageChange}
              page={historyPage}
              pageLabel={labels.page}
              previousLabel={labels.previous}
            />
          </div>
        )}
      </div>
    </div>
  );
}
