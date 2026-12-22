"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchReferralAccounts } from "@/lib/client-area-referral.client";

export type ReferralAccountsState =
  | { status: "loading"; accounts: string[] }
  | { status: "ready"; accounts: string[] }
  | { status: "error"; accounts: string[] };

/**
 * The customer's live account numbers for the referral forms.
 * `reload` is meant for event handlers (the retry button).
 */
export function useReferralAccounts(): ReferralAccountsState & {
  reload: () => void;
} {
  const [state, setState] = useState<ReferralAccountsState>({
    status: "loading",
    accounts: [],
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void fetchReferralAccounts().then((result) => {
      if (cancelled) {
        return;
      }

      setState(
        result.ok
          ? { status: "ready", accounts: result.data }
          : { status: "error", accounts: [] },
      );
    });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading", accounts: [] });
    setAttempt((value) => value + 1);
  }, []);

  return { ...state, reload };
}
