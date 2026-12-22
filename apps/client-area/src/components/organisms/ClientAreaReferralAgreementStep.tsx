"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import { ClientAreaTradePilotActionButton } from "@/components/atoms/ClientAreaTradePilotActionButton";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import {
  submitReferralRequest,
  type ReferralClientErrorCode,
  type ReferralPageCopy,
} from "@/lib/client-area-referral.client";
import type { AppLocale } from "@/locales";
import { REFERRAL_AGREEMENT_DRAFT } from "@/locales/shared/referral-agreement";

const AGREEMENT_HEADINGS = new Set([
  "1. Ruang lingkup",
  "Skema dan Komisi",
  "Hal-hal Yang Tidak Diperbolehkan",
  "Batasan Tanggung Jawab, Penangguhan, Penonaktifan, Penghapusan Akun dan Pengakhiran",
  "Kerahasiaan dan Perlindungan Data Pribadi",
  "Pernyataan Sesuai Peraturan Badan Pengawas Perdagangan Berjangka Komoditi",
  "Pembaharuan Ketentuan",
  "Hukum Yang Berlaku",
]);

function formatAgreement(text: string) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const items: { heading?: string; number?: string; text?: string }[] = [];
  for (const line of lines) {
    if (AGREEMENT_HEADINGS.has(line)) {
      items.push({ heading: line });
    } else if (/^(?:\d+\.\d+(?:\.\d+)?|\([ivx]+\))$/.test(line)) {
      items.push({ number: line });
    } else {
      const last = items[items.length - 1];
      if (last?.number && !last.text) last.text = line;
      else items.push({ text: line });
    }
  }
  return items;
}

type ClientAreaReferralAgreementStepProps = {
  locale: AppLocale;
  copy: ReferralPageCopy;
  /** The live account that applies, and the chosen row from the masked bank list. */
  account: string;
  bankId: string;
  onBack: () => void;
};

export function ClientAreaReferralAgreementStep({
  locale,
  copy,
  account,
  bankId,
  onBack,
}: ClientAreaReferralAgreementStepProps) {
  const registration = copy.registration;
  const agreement = registration.agreement;
  const inFlight = useRef(false);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [errorCode, setErrorCode] = useState<ReferralClientErrorCode | null>(
    null,
  );

  // After a timeout or a dropped connection the application may still have been
  // saved, so the customer is told to check with support instead of retrying.
  const outcomeUnknown = errorCode === "timeout" || errorCode === "network";
  const canSubmit = accepted && Boolean(account && bankId) && !submitting;

  async function handleSubmit() {
    // A second click while the first request is in flight is ignored.
    if (inFlight.current || !canSubmit) return;

    inFlight.current = true;
    setSubmitting(true);
    setErrorCode(null);

    const result = await submitReferralRequest(account, bankId);

    inFlight.current = false;
    setSubmitting(false);

    if (result.ok) {
      setDone(true);
      return;
    }

    setErrorCode(result.code);
  }

  if (done) {
    return (
      <section className="space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
        <h1 className="text-xl font-bold text-emerald-200 sm:text-2xl">
          {agreement.successTitle}
        </h1>
        <p className="text-sm text-emerald-100 sm:text-base" role="status">
          {agreement.successDescription}
        </p>
        <Link
          href={resolveLocalizedHref(locale, "/client-area/account/kode-referal")}
          prefetch={false}
          className="inline-block text-sm font-semibold text-yellow-400 underline underline-offset-4"
        >
          {agreement.backToProgram}
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <h1 className="text-xl font-bold text-white sm:text-2xl">
        {registration.agreementTitle}
      </h1>
      <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
        {registration.agreementIntroduction}
      </p>
      <div className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/80 p-5 text-sm leading-7 text-zinc-300 sm:p-6">
        {formatAgreement(REFERRAL_AGREEMENT_DRAFT).map((item, index) =>
          item.heading ? (
            <h2
              key={index}
              className="border-b border-white/10 pb-2 pt-3 text-base font-bold text-white first:pt-0"
            >
              {item.heading}
            </h2>
          ) : item.number ? (
            <div key={index} className="flex items-start gap-3">
              <span className="w-12 shrink-0 font-semibold text-yellow-400">
                {item.number}
              </span>
              <p className="min-w-0">{item.text}</p>
            </div>
          ) : (
            <p key={index}>{item.text}</p>
          ),
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-zinc-200 sm:text-base">
        <input
          type="checkbox"
          checked={accepted}
          disabled={submitting}
          onChange={(event) => {
            setAccepted(event.target.checked);
            setErrorCode(null);
          }}
          className="mt-1 h-4 w-4 shrink-0 accent-yellow-400"
        />
        <span>{agreement.accept}</span>
      </label>

      {errorCode ? (
        <div
          className="max-w-xl space-y-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200"
          role="alert"
        >
          <p>{outcomeUnknown ? agreement.timeout : copy.errors[errorCode]}</p>
          {outcomeUnknown ? (
            <Link
              href={resolveLocalizedHref(locale, "/contact-us")}
              className="font-semibold text-yellow-400 underline underline-offset-4"
            >
              {copy.contactLabel}
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="max-w-sm space-y-3">
        <ClientAreaTradePilotActionButton
          disabled={!canSubmit}
          icon={null}
          onClick={() => void handleSubmit()}
          variant="primary"
        >
          {submitting ? agreement.submitting : agreement.submit}
        </ClientAreaTradePilotActionButton>
        <button
          type="button"
          disabled={submitting}
          onClick={onBack}
          className="text-sm text-yellow-400 underline underline-offset-4 disabled:opacity-50"
        >
          {registration.bank.back}
        </button>
      </div>
    </section>
  );
}
