"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { AccountMode } from "@/components/organisms/client-area.types";
import { useAccountSummarySource } from "@/components/providers/ClientAreaAccountSummarySourceProvider";
import {
  ACCOUNT_SUMMARY_FALLBACK_REFRESH_MS,
  useAccountSummary,
  type AccountSummaryState,
} from "@/hooks/useAccountSummary";
import { useLiveQuoteStream } from "@/hooks/useLiveQuoteStream";
import { retrySaiStream, useSaiStream } from "@/hooks/useSaiStream";
import type { LiveQuotePayload } from "@/lib/live-quotes";
import type { OpenPositionCard } from "@/types/account-summary";

type ReadyState = Extract<AccountSummaryState, { status: "ready" }>;

/** How often the live price estimate on screen is allowed to move. */
const LIVE_DISPLAY_REFRESH_MS = 15000;
/** With the websocket source the screen follows the price stream every second. */
const SAI_DISPLAY_REFRESH_MS = 1000;

/** Closing-side price of the held products at the moment a snapshot arrived. */
type Baseline = {
  state: ReadyState;
  prices: Record<string, number>;
};

/**
 * A long position closes at the bid (`tick.sell`), a short one at the ask
 * (`tick.buy`) — the same side SGB reports as `closingPrice`.
 */
function closingPrice(
  quotes: LiveQuotePayload,
  position: OpenPositionCard,
): number | null {
  // The feed may key a product with or without the "_BBJ" suffix (the ticker
  // accepts both), so a position must match either spelling.
  const name = position.productName;
  const tick =
    quotes[name] ??
    quotes[name.endsWith("_BBJ") ? name.slice(0, -4) : `${name}_BBJ`];
  // Use the feed's own `price` so every position of a product shows the same
  // current price; bid/ask only back it up when `price` is missing.
  const raw = tick?.price || (position.side === "buy" ? tick?.sell : tick?.buy);
  const parsed = Number(raw);

  return raw !== undefined && Number.isFinite(parsed) ? parsed : null;
}

function snapshotPrices(quotes: LiveQuotePayload, state: ReadyState) {
  const prices: Record<string, number> = {};

  for (const position of state.positions) {
    const price = closingPrice(quotes, position);

    if (price !== null) {
      prices[position.id] = price;
    }
  }

  return prices;
}

/** P/L per 1.0 of price move, remembered per position once it can be derived. */
const plMultiplierByPosition = new Map<string, number>();

/**
 * How much money one full price unit is worth for this position (lot size and
 * contract size folded together). It is read from SGB's own snapshot
 * (profitLoss / ((currentPrice - openPrice) * side)), so no contract size is
 * assumed, and remembered because a fresh position (current == open) cannot
 * reveal it yet.
 */
function resolvePlMultiplier(position: OpenPositionCard, sign: number) {
  const { currentPrice, openPrice, profitLoss } = position;

  if (currentPrice !== null && openPrice !== null && profitLoss !== null) {
    const move = (currentPrice - openPrice) * sign;

    if (Math.abs(move) >= 1e-9) {
      const multiplier = profitLoss / move;

      if (Number.isFinite(multiplier) && multiplier > 0) {
        plMultiplierByPosition.set(position.id, multiplier);
        return multiplier;
      }
    }
  }

  return plMultiplierByPosition.get(position.id) ?? null;
}

/**
 * Recomputes every open position from its open price and the live closing price:
 * P/L = (live price - open price) * side * multiplier. The account figures that
 * depend on floating P/L move by the same difference against SGB's snapshot.
 * Positions without a live price or a known multiplier keep SGB's own figure.
 */
function applyLivePrices(
  baseline: Baseline,
  quotes: LiveQuotePayload,
): ReadyState {
  const { state } = baseline;
  let floatingShift = 0;
  let anyPositionMoved = false;

  const positions = state.positions.map((position) => {
    const sign = position.side === "buy" ? 1 : -1;
    const { openPrice, profitLoss } = position;
    const now = closingPrice(quotes, position);

    if (openPrice === null || profitLoss === null || now === null) {
      return position;
    }

    const multiplier = resolvePlMultiplier(position, sign);

    if (multiplier === null) {
      return position;
    }

    const livePl = (now - openPrice) * sign * multiplier;
    const shift = livePl - profitLoss;

    if (!Number.isFinite(livePl) || Math.abs(shift) < 1e-9) {
      return position;
    }

    floatingShift += shift;
    anyPositionMoved = true;

    return { ...position, currentPrice: now, profitLoss: livePl };
  });

  // Offsetting positions (a hedge) can move individually while the total stays
  // put, so only "nothing moved at all" may return the untouched snapshot.
  if (!anyPositionMoved) {
    return state;
  }

  const { account } = state;
  const shifted = (value: number | null) =>
    value === null ? null : value + floatingShift;

  return {
    ...state,
    positions,
    account: {
      ...account,
      floatingPl: shifted(account.floatingPl),
      equity: shifted(account.equity),
      // edtm = equity − dtm, so it moves with equity.
      effectiveMargin: shifted(account.effectiveMargin),
    },
  };
}

/**
 * ACCOUNT_SUMMARY_SOURCE=http: SGB's /etrade/accountsummary is fetched on a slow
 * poll (the official figures), and between fetches the live price feed (already
 * open in the browser) moves the positions' closing price and floating P/L, so
 * the screen updates every tick. Each new snapshot replaces the estimate with
 * SGB's own numbers. Includes open and settled positions.
 *
 * `enabled: false` turns the whole hook into a no-op (no polling, no timers).
 */
function useHttpLiveAccountSummary(
  mode: AccountMode,
  enabled: boolean,
  displayRefreshMs: number = LIVE_DISPLAY_REFRESH_MS,
) {
  const summary = useAccountSummary(mode, {
    refreshMs: ACCOUNT_SUMMARY_FALLBACK_REFRESH_MS,
    enabled,
  });
  // Position P/L is measured against the public price feed, which
  // useLiveQuoteStream already prefers over the SAI prices.
  const { quotes } = useLiveQuoteStream();
  const quotesRef = useRef(quotes);
  const [baseline, setBaseline] = useState<Baseline | null>(null);
  const [displayQuotes, setDisplayQuotes] = useState(quotes);
  const { state } = summary;

  useEffect(() => {
    quotesRef.current = quotes;
  }, [quotes]);

  // The feed ticks many times a second; the screen only follows it this often.
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const timer = window.setInterval(
      () => setDisplayQuotes(quotesRef.current),
      displayRefreshMs,
    );

    return () => window.clearInterval(timer);
  }, [enabled, displayRefreshMs]);

  // A new snapshot arrived: remember where the prices were at that moment.
  useEffect(() => {
    if (!enabled) {
      return;
    }

    if (state.status !== "ready") {
      setBaseline(null);
      return;
    }

    setBaseline({ state, prices: snapshotPrices(quotesRef.current, state) });
    // Keep the displayed quotes in step with the baseline so a fresh snapshot
    // does not show a move measured against older prices.
    setDisplayQuotes(quotesRef.current);
  }, [enabled, state]);

  const liveState = useMemo<AccountSummaryState>(() => {
    if (state.status !== "ready" || baseline?.state !== state) {
      return state;
    }

    return applyLivePrices(baseline, displayQuotes);
  }, [state, baseline, displayQuotes]);

  return { state: liveState, retry: summary.retry };
}

/**
 * ACCOUNT_SUMMARY_SOURCE=websocket: the SAI stream carries the account figures
 * (live, every tick) but not open or settled positions. Those come from the
 * slow /etrade/accountsummary poll (same hook as the http source, so their P/L
 * still moves with the live price feed) and are merged in here. The stream
 * store is shared with the live price feed, so reading it opens no extra
 * connection.
 *
 * While the first positions request is in flight the state stays `loading`, so
 * the Transaksi list does not flash "no positions". If that request fails the
 * account figures still show and positions fall back to empty.
 */
function useSaiAccountSummary(mode: AccountMode, enabled: boolean) {
  const { account, status } = useSaiStream(mode);
  // The SAI stream never carries positions (verified on a captured stream:
  // only `account`, `prices` and `alive` events), so they come from the slow
  // /account-summary poll, whose P/L still moves with the live price feed.
  const positionsSource = useHttpLiveAccountSummary(
    mode,
    enabled,
    SAI_DISPLAY_REFRESH_MS,
  );
  const retryStream = useCallback(() => retrySaiStream(mode), [mode]);
  const retryPositions = positionsSource.retry;
  const retry = useCallback(() => {
    retryStream();
    retryPositions();
  }, [retryStream, retryPositions]);
  const positionsState = positionsSource.state;

  const state = useMemo<AccountSummaryState>(() => {
    if (!account) {
      // The stream has no account (still connecting, or the upstream socket is
      // down): fall back to SGB's own HTTP snapshot, which is already polled for
      // the positions, so the card is never empty while that endpoint works.
      if (positionsState.status === "ready") {
        return positionsState;
      }

      if (status === "connecting" || positionsState.status === "loading") {
        return { status: "loading" };
      }

      return positionsState;
    }

    // Wait for the first positions request so the Transaksi list does not
    // flash "no positions".
    if (positionsState.status === "loading") {
      return { status: "loading" };
    }

    // If that request fails the account figures still show; positions stay empty.
    const positions =
      positionsState.status === "ready" ? positionsState.positions : [];

    // Account figures, Floating P/L included, come straight from the websocket
    // stream; only the positions list comes from the HTTP poll.
    return {
      status: "ready",
      // The polled snapshot is moved by the live price feed (floating P/L, equity
      // and effective margin follow every tick); the stream's own account event
      // only moves when SAI prices do, so it is the fallback.
      account: positionsState.status === "ready" ? positionsState.account : account,
      positions,
      settled: positionsState.status === "ready" ? positionsState.settled : [],
    };
  }, [account, positionsState, status]);

  return { state, retry };
}

/**
 * The account summary for Beranda/Transaksi. Where it comes from is decided by
 * the server-side ACCOUNT_SUMMARY_SOURCE env (`websocket` | `http`). Both hooks
 * are always called (hook order must not change); the one that is not selected
 * does no network work.
 */
export function useLiveAccountSummary(mode: AccountMode) {
  const source = useAccountSummarySource();
  const websocket = useSaiAccountSummary(mode, source === "websocket");
  const http = useHttpLiveAccountSummary(mode, source === "http");

  return source === "websocket" ? websocket : http;
}
