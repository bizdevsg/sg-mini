"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Landmark } from "lucide-react";

import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import {
  fetchReferralBankAccounts,
  type ReferralClientErrorCode,
  type ReferralPageCopy,
} from "@/lib/client-area-referral.client";
import {
  resolveReferralBankIcon,
  type ReferralBankAccount,
} from "@/lib/client-area-referral.shared";
import type { AppLocale } from "@/locales";

type BankListState =
  | { status: "loading" }
  | { status: "ready"; accounts: ReferralBankAccount[] }
  | { status: "error"; code: ReferralClientErrorCode };

type BankListProps = {
  locale: AppLocale;
  copy: ReferralPageCopy;
  account: string;
  selectedId: string;
  onSelect: (id: string) => void;
};

// Mounted with `key={account}`: switching account remounts it, which discards
// the previous list and loads the new one without any effect-driven reset.
function BankAccountList({
  locale,
  copy,
  account,
  selectedId,
  onSelect,
}: BankListProps) {
  const bankCopy = copy.registration.bank;
  const [state, setState] = useState<BankListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void fetchReferralBankAccounts(account).then((result) => {
      if (cancelled) {
        return;
      }

      setState(
        result.ok
          ? { status: "ready", accounts: result.data }
          : { status: "error", code: result.code },
      );
    });

    return () => {
      cancelled = true;
    };
  }, [account, attempt]);

  if (state.status === "loading") {
    return (
      <p className="text-sm text-zinc-300" role="status">
        {bankCopy.loading}
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <div className="space-y-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
        <p className="text-sm text-red-200" role="alert">
          {bankCopy.loadError} {copy.errors[state.code]}
        </p>
        <button
          type="button"
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((value) => value + 1);
          }}
          className="text-sm font-semibold text-yellow-400 underline underline-offset-4"
        >
          {bankCopy.retry}
        </button>
      </div>
    );
  }

  if (state.accounts.length === 0) {
    return (
      <div className="space-y-2 rounded-xl border border-white/10 bg-zinc-900 p-4">
        <p className="text-sm text-zinc-200" role="status">
          {bankCopy.empty}
        </p>
        <Link
          href={resolveLocalizedHref(locale, "/contact-us")}
          className="text-sm font-semibold text-yellow-400 underline underline-offset-4"
        >
          {copy.contactLabel}
        </Link>
      </div>
    );
  }

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold text-white">
        {bankCopy.title} <span className="text-red-400">*</span>
      </legend>
      {state.accounts.map((bank) => {
        const icon = resolveReferralBankIcon(bank.bankCode, bank.bankName);
        const selected = selectedId === bank.id;

        return (
          <label
            key={bank.id}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm transition focus-within:outline focus-within:outline-2 focus-within:outline-yellow-400 ${selected ? "border-yellow-400/70 bg-yellow-400/10" : "border-white/5 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"}`}
          >
            <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1.5 text-zinc-700">
              {icon ? (
                <Image
                  src={icon}
                  alt=""
                  width={40}
                  height={24}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Landmark aria-hidden="true" className="h-5 w-5" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-white">
                {bank.bankName || bank.bankCode}
              </span>
              <span className="block text-zinc-300">{bank.maskedNumber}</span>
              <span className="block truncate text-xs text-zinc-400">
                {[
                  bank.ownerName && `${bankCopy.holder} ${bank.ownerName}`,
                  bank.currency,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            <input
              type="radio"
              name="referral-bank-account"
              value={bank.id}
              checked={selected}
              onChange={() => onSelect(bank.id)}
              className="h-4 w-4 accent-yellow-400"
            />
          </label>
        );
      })}
    </fieldset>
  );
}

type ClientAreaReferralBankStepProps = BankListProps & {
  onBack: () => void;
  onNext: () => void;
};

export function ClientAreaReferralBankStep({
  onBack,
  onNext,
  ...listProps
}: ClientAreaReferralBankStepProps) {
  const { copy, account, selectedId } = listProps;

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();

        if (selectedId) {
          onNext();
        }
      }}
    >
      <p className="rounded-2xl border border-yellow-500/40 bg-yellow-400/10 p-5 text-sm leading-relaxed text-yellow-100">
        {copy.registration.bank.information}
      </p>
      {account ? <BankAccountList key={account} {...listProps} /> : null}
      <div className="flex max-w-sm flex-col gap-3">
        <button
          type="submit"
          disabled={!selectedId}
          className="w-full rounded-2xl bg-linear-to-b from-yellow-500 to-yellow-600 px-4 py-4 font-bold text-black hover:from-yellow-400 hover:to-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {copy.registration.next}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="self-start text-sm text-yellow-400 underline underline-offset-4"
        >
          {copy.registration.bank.back}
        </button>
      </div>
    </form>
  );
}
