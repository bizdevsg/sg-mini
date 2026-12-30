"use client";

import { useState } from "react";
import Link from "next/link";
import { CornerUpLeft } from "lucide-react";

import { ClientAreaReferralAgreementStep } from "@/components/organisms/ClientAreaReferralAgreementStep";
import { ClientAreaReferralBankStep } from "@/components/organisms/ClientAreaReferralBankStep";
import { ClientAreaReferralUploadStep } from "@/components/organisms/ClientAreaReferralUploadStep";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { useReferralAccounts } from "@/hooks/useReferralAccounts";
import { getMessages, type AppLocale } from "@/locales";

export function ClientAreaReferralRegistration({
  locale,
}: {
  locale: AppLocale;
}) {
  const accounts = useReferralAccounts();
  const [selectedAccount, setSelectedAccount] = useState("");
  const [hasFile, setHasFile] = useState(false);
  const [bankId, setBankId] = useState("");
  const [step, setStep] = useState(0);
  const { clientArea } = getMessages(locale);
  const copy = clientArea.referralPage;
  const registration = copy.registration;

  // With a single live account there is nothing to choose.
  const account =
    selectedAccount ||
    (accounts.status === "ready" && accounts.accounts.length === 1
      ? accounts.accounts[0]
      : "");

  // Cincin langkah aktif: setengah lingkaran sebelum syarat langkah itu terpenuhi
  // (file diunggah / bank dipilih), penuh setelahnya.
  const currentStepProgress =
    step === 0 ? (hasFile ? 1 : 0.5) : step === 1 ? (bankId ? 1 : 0.5) : 1;

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:gap-0">
        <Link
          href={resolveLocalizedHref(
            locale,
            "/client-area/account/kode-referal",
          )}
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-yellow-500 p-2 text-sm font-semibold text-zinc-300 transition hover:border-yellow-500/40 hover:text-yellow-400"
        >
          <CornerUpLeft className="stroke-3 text-black h-4.5 w-4.5" />
        </Link>

        <div className="w-full max-w-5xl mx-auto space-y-3 sm:space-y-5">
          <ol
            className="grid grid-cols-3 gap-2 w-full"
            aria-label={clientArea.referralPage.title}
          >
            {registration.steps.map((stepLabel, index) => (
              <li
                key={stepLabel}
                className="relative flex flex-col items-center gap-2 text-center text-xs text-zinc-300 sm:text-sm"
                aria-current={index === step ? "step" : undefined}
              >
                {index < 2 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-5 h-0.5 w-full ${index < step ? "bg-yellow-400" : "bg-zinc-600"}`}
                  />
                )}
                <span
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full text-base font-bold ${index < step ? "border-4 border-yellow-400 bg-yellow-400 text-black" : "bg-black text-white"} ${index > step ? "border-4 border-zinc-600" : ""}`}
                >
                  {index === step && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 40 40"
                      className="absolute inset-0 h-full w-full -rotate-90"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="18"
                        fill="none"
                        strokeWidth="4"
                        className="stroke-zinc-600"
                      />
                      <circle
                        cx="20"
                        cy="20"
                        r="18"
                        fill="none"
                        strokeWidth="4"
                        pathLength={100}
                        strokeDasharray={100}
                        strokeDashoffset={100 - currentStepProgress * 100}
                        className="stroke-yellow-400 transition-[stroke-dashoffset] duration-500"
                      />
                    </svg>
                  )}
                  <span className="relative">
                    {index < step ? "✓" : index + 1}
                  </span>
                </span>
                <span>{stepLabel}</span>
              </li>
            ))}
          </ol>

          {/* Kept mounted (just hidden) so the chosen file and the "already uploaded" memo survive going back. */}
          <div hidden={step !== 0}>
            <ClientAreaReferralUploadStep
              locale={locale}
              copy={copy}
              accounts={accounts}
              account={account}
              onAccountChange={(next) => {
                setSelectedAccount(next);
                setBankId("");
              }}
              onAdvance={() => setStep(1)}
              onFileChange={setHasFile}
            />
          </div>

          {step === 1 ? (
            <ClientAreaReferralBankStep
              locale={locale}
              copy={copy}
              account={account}
              selectedId={bankId}
              onSelect={setBankId}
              onBack={() => setStep(0)}
              onNext={() => setStep(2)}
            />
          ) : null}

          {step === 2 ? (
            <ClientAreaReferralAgreementStep
              locale={locale}
              copy={copy}
              account={account}
              bankId={bankId}
              onBack={() => setStep(1)}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
