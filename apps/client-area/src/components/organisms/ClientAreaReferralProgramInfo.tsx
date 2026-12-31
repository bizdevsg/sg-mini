"use client";

import Link from "next/link";
import { useRef } from "react";

import { ButtonLink } from "@/components/atoms/ButtonLink";
import { ClientAreaReferralLiveAccountModal } from "@/components/molecules/ClientAreaReferralLiveAccountModal";
import { ClientAreaReferralUplineForm } from "@/components/organisms/ClientAreaReferralUplineForm";
import { useReferralAccounts } from "@/hooks/useReferralAccounts";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { CLIENT_AREA_REFERRAL_DASHBOARD_PREVIEW } from "@/lib/client-area-features";
import { getReferralDashboardCopy } from "@/lib/client-area-referral-dashboard.shared";
import { PUBLIC_WEBSITE_URL } from "@/lib/env";
import { getMessages, type AppLocale } from "@/locales";

/** Registration steps, upline-code form and terms of the referral program. */
export function ClientAreaReferralProgramInfo({
  locale,
  showDashboardLink = false,
}: {
  locale: AppLocale;
  showDashboardLink?: boolean;
}) {
  const { referralPage } = getMessages(locale).clientArea;
  const accounts = useReferralAccounts();
  const liveAccountModalRef = useRef<HTMLDialogElement>(null);
  // A demo-only customer has no live account and cannot register. If the
  // account list fails to load, the registration page shows its own error.
  const noLiveAccount =
    accounts.status === "ready" && accounts.accounts.length === 0;
  const termsUrl = `${PUBLIC_WEBSITE_URL.replace(/\/+$/, "")}/${locale}/syarat-dan-ketentuan`;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="referral-steps-title"
        className="flex flex-col gap-8 px-1 lg:flex-row lg:items-center lg:gap-10"
      >
        <div className="w-full">
          <h2
            id="referral-steps-title"
            className="text-lg font-bold text-white sm:text-xl"
          >
            {referralPage.stepsTitle}
          </h2>
          <ol className="mt-4 pl-2 sm:pl-4">
            {referralPage.steps.map((step, index) => (
              <li
                key={step}
                className="flex w-full items-center gap-4 border-b border-dashed border-yellow-500/60 py-3 last:border-b-0"
              >
                <span className="w-6 shrink-0 text-xl font-bold text-yellow-400">
                  {index + 1}
                </span>
                <p className="text-sm text-zinc-100 sm:text-base">{step}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex w-full flex-col items-center gap-5 rounded-2xl border border-yellow-500/20 bg-zinc-900/80 p-6 text-center sm:p-8">
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
            {referralPage.registrationDescription}
          </p>
          <div className="w-full max-w-xs">
            {accounts.status === "loading" || noLiveAccount ? (
              <button
                type="button"
                aria-haspopup="dialog"
                disabled={accounts.status === "loading"}
                onClick={() => liveAccountModalRef.current?.showModal()}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-[#f4cf73]/70 bg-linear-to-b from-[#FF9600] to-[#FFDE00] px-7 text-sm font-semibold text-[#1b1307] transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60"
              >
                {referralPage.registrationLabel}
              </button>
            ) : (
              <ButtonLink
                href={resolveLocalizedHref(
                  locale,
                  "/client-area/account/kode-referal/daftar",
                )}
                className="w-full"
              >
                {referralPage.registrationLabel}
              </ButtonLink>
            )}
            {/* Preview only: dummy dashboard, skips live-account/approval. */}
            {showDashboardLink && CLIENT_AREA_REFERRAL_DASHBOARD_PREVIEW ? (
              <Link
                href={resolveLocalizedHref(
                  locale,
                  "/client-area/account/kode-referal/dashboard",
                )}
                prefetch={false}
                className="mt-3 inline-block text-sm font-semibold text-yellow-400 underline-offset-4 hover:underline"
              >
                {getReferralDashboardCopy(locale).title}
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <ClientAreaReferralLiveAccountModal
        copy={referralPage}
        dialogRef={liveAccountModalRef}
        locale={locale}
      />

      <ClientAreaReferralUplineForm locale={locale} copy={referralPage} />

      <section className="rounded-2xl border border-white/10 bg-zinc-900/80 px-5 py-5 sm:px-6">
        <h3 className="text-base font-bold text-white">
          {referralPage.noticeTitle}
        </h3>
        <p className="mt-1.5 text-sm text-zinc-400">
          {referralPage.noticeDescription}
        </p>
      </section>

      <a
        href={termsUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-block text-sm font-semibold text-yellow-400 underline underline-offset-4 transition hover:text-yellow-300"
      >
        {referralPage.termsLabel}
      </a>
    </div>
  );
}
