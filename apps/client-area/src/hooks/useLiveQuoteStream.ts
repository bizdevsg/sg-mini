"use client";

import { useMemo } from "react";

import { useClientAreaAccountMode } from "@/components/providers/ClientAreaAccountModeProvider";
import { useRoyalLiveQuotes } from "@/hooks/useRoyalLiveQuotes";
import { useSaiStream } from "@/hooks/useSaiStream";

export type LiveQuoteConnectionStatus = "connecting" | "live" | "reconnecting" | "error";

/**
 * Live prices for every Client Area screen. The public price feed
 * (NEXT_PUBLIC_LIVE_QUOTE_SOCKET_URL) is the primary source because it keeps
 * ticking when the SAI account stream stalls; SAI only fills in products the
 * public feed does not carry. `status` still describes the SAI stream.
 */
export function useLiveQuoteStream() {
  const { accountMode } = useClientAreaAccountMode();
  const { quotes: saiQuotes, status, lastUpdated: saiLastUpdated } =
    useSaiStream(accountMode);
  const royalQuotes = useRoyalLiveQuotes();
  const quotes = useMemo(
    () => ({ ...saiQuotes, ...royalQuotes }),
    [saiQuotes, royalQuotes],
  );
  const lastUpdated = useMemo(
    () =>
      Object.values(royalQuotes)
        .map((tick) => tick?.date_time)
        .filter((value): value is string => Boolean(value))
        .sort()
        .at(-1) ?? saiLastUpdated,
    [royalQuotes, saiLastUpdated],
  );

  return { quotes, status, lastUpdated };
}
