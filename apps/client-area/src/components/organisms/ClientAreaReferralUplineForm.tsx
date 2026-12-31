"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

import { ClientAreaReferralAccountSelect } from "@/components/molecules/ClientAreaReferralAccountSelect";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { useReferralAccounts } from "@/hooks/useReferralAccounts";
import {
  submitReferralUpline,
  type ReferralClientErrorCode,
  type ReferralPageCopy,
} from "@/lib/client-area-referral.client";
import {
  clearReferralCookie,
  readReferralCookie,
} from "@/lib/client-area-referral-cookie";
import type { AppLocale } from "@/locales";

const MAX_CODE_LENGTH = 100;

// The cookie does not change while the form is open.
const subscribeToNothing = () => () => {};

export function ClientAreaReferralUplineForm({
  locale,
  copy,
}: {
  locale: AppLocale;
  copy: ReferralPageCopy;
}) {
  const upline = copy.upline;
  const accounts = useReferralAccounts();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inFlight = useRef(false);
  const [selectedAccount, setSelectedAccount] = useState("");
  // null until the customer types; until then the referral link's code is used.
  const [typedCode, setCode] = useState<string | null>(null);
  const linkCode = useSyncExternalStore(
    subscribeToNothing,
    readReferralCookie,
    () => "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [errorCode, setErrorCode] = useState<ReferralClientErrorCode | null>(
    null,
  );

  const account =
    selectedAccount ||
    (accounts.status === "ready" && accounts.accounts.length === 1
      ? accounts.accounts[0]
      : "");
  // Opening your own link must not prefill your own account.
  const isOwnCode =
    accounts.status === "ready" && accounts.accounts.includes(linkCode);
  const code = typedCode ?? (isOwnCode ? "" : linkCode);
  const trimmedCode = code.trim();
  const canSubmit = Boolean(account && trimmedCode) && !submitting;
  const noLiveAccount =
    accounts.status === "ready" && accounts.accounts.length === 0;
  // After a timeout or a dropped connection the request may still have been
  // saved, so the customer is told to check with support instead of retrying.
  const outcomeUnknown = errorCode === "timeout" || errorCode === "network";
  const contactHref = resolveLocalizedHref(locale, "/contact-us");

  async function confirm() {
    // A second click (or Enter) while the first request is in flight is ignored.
    if (inFlight.current || !account || !trimmedCode) return;

    inFlight.current = true;
    setSubmitting(true);
    setErrorCode(null);
    dialogRef.current?.close();

    const result = await submitReferralUpline(account, trimmedCode);

    inFlight.current = false;
    setSubmitting(false);

    if (result.ok) {
      clearReferralCookie();
      setDone(true);
      return;
    }

    setErrorCode(result.code);
  }

  if (done) {
    return (
      <section
        aria-labelledby="referral-upline-title"
        className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-5 sm:px-6"
      >
        <h3
          id="referral-upline-title"
          className="text-base font-bold text-emerald-200"
        >
          {upline.successTitle}
        </h3>
        <p className="mt-1.5 text-sm text-emerald-100" role="status">
          {upline.success}
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="referral-upline-title"
      className="rounded-2xl border border-white/10 bg-zinc-900/80 px-5 py-5 sm:px-6"
    >
      <h3 id="referral-upline-title" className="text-base font-bold text-white">
        {upline.title}
      </h3>
      <p className="mt-1.5 text-sm text-zinc-400">{upline.description}</p>

      {accounts.status === "loading" ? (
        <p className="mt-4 text-sm text-zinc-300" role="status">
          {copy.registration.account.loading}
        </p>
      ) : null}

      {accounts.status === "error" ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-red-200" role="alert">
            {copy.registration.account.loadError}
          </p>
          <button
            type="button"
            onClick={accounts.reload}
            className="text-sm font-semibold text-yellow-400 underline underline-offset-4"
          >
            {copy.registration.account.retry}
          </button>
        </div>
      ) : null}

      {noLiveAccount ? (
        <p className="mt-4 text-sm text-zinc-300" role="status">
          {upline.noLiveAccount}
        </p>
      ) : null}

      {accounts.status === "ready" && !noLiveAccount ? (
        <form
          className="mt-4 max-w-sm space-y-4"
          onSubmit={(event) => {
            event.preventDefault();

            if (canSubmit) dialogRef.current?.showModal();
          }}
        >
          {/* A single live account is selected automatically; the confirmation dialog still shows it. */}
          {accounts.accounts.length > 1 ? (
            <ClientAreaReferralAccountSelect
              id="referral-upline-account"
              label={upline.accountLabel}
              placeholder={upline.accountPlaceholder}
              accounts={accounts.accounts}
              value={account}
              disabled={submitting}
              onChange={(next) => {
                setSelectedAccount(next);
                setErrorCode(null);
              }}
            />
          ) : null}
          <div className="space-y-2">
            <label
              htmlFor="referral-upline-code"
              className="block text-sm font-semibold text-white"
            >
              {upline.codeLabel}
            </label>
            <input
              id="referral-upline-code"
              name="referral-code"
              value={code}
              maxLength={MAX_CODE_LENGTH}
              autoComplete="off"
              spellCheck={false}
              disabled={submitting}
              aria-describedby="referral-upline-code-hint"
              onChange={(event) => {
                setCode(event.target.value);
                setErrorCode(null);
              }}
              className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-white placeholder:text-zinc-500 focus:border-yellow-400 focus:outline-none disabled:opacity-60"
            />
            <p id="referral-upline-code-hint" className="text-xs text-zinc-400">
              {upline.codeHint}
            </p>
          </div>

          {errorCode ? (
            <div
              className="space-y-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200"
              role="alert"
            >
              <p>{outcomeUnknown ? upline.timeout : copy.errors[errorCode]}</p>
              {outcomeUnknown ? (
                <Link
                  href={contactHref}
                  className="font-semibold text-yellow-400 underline underline-offset-4"
                >
                  {copy.contactLabel}
                </Link>
              ) : null}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-2xl bg-linear-to-b from-yellow-500 to-yellow-600 px-4 py-3 font-bold text-black hover:from-yellow-400 hover:to-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? upline.submitting : upline.submit}
          </button>
        </form>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-labelledby="referral-upline-confirm-title"
        className="animated-dialog m-auto w-[min(92vw,420px)] rounded-3xl border border-white/10 bg-zinc-900 p-5 text-white shadow-2xl backdrop:bg-black/70 sm:p-6"
      >
        <h2 id="referral-upline-confirm-title" className="text-lg font-bold">
          {upline.confirmTitle}
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div>
            <dt className="text-zinc-400">{upline.confirmAccount}</dt>
            <dd className="font-semibold break-all">{account}</dd>
          </div>
          <div>
            <dt className="text-zinc-400">{upline.confirmCode}</dt>
            <dd className="font-semibold break-all">{trimmedCode}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-xl border border-yellow-500/30 bg-yellow-400/10 p-3 text-sm text-yellow-100">
          {upline.confirmWarning}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-xl bg-zinc-700 px-4 py-2 text-sm font-semibold hover:bg-zinc-600"
          >
            {upline.confirmCancel}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void confirm()}
            className="rounded-xl bg-yellow-400 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"
          >
            {upline.confirmSubmit}
          </button>
        </div>
      </dialog>
    </section>
  );
}
