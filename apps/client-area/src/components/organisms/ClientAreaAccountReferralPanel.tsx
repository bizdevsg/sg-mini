"use client";

import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { ButtonLink } from "@/components/atoms/ButtonLink";
import { ClientAreaReferralUplineForm } from "@/components/organisms/ClientAreaReferralUplineForm";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { CLIENT_AREA_REFERRAL_DASHBOARD_PREVIEW } from "@/lib/client-area-features";
import { getReferralDashboardCopy } from "@/lib/client-area-referral-dashboard.shared";
import { PUBLIC_WEBSITE_URL } from "@/lib/env";
import { getMessages, type AppLocale } from "@/locales";
import { CornerUpLeft } from "lucide-react";

const SOLID_CIRCLE_NAME = "SOLID Circle";

type ClientAreaAccountReferralPanelProps = {
  locale: AppLocale;
};

export function ClientAreaAccountReferralPanel({
  locale,
}: ClientAreaAccountReferralPanelProps) {
  const { clientArea } = getMessages(locale);
  const accountHref = resolveLocalizedHref(locale, "/client-area/account");
  const referralPage = clientArea.referralPage;
  const heroDescriptionParts =
    referralPage.hero.description.split(SOLID_CIRCLE_NAME);
  const termsUrl = `${PUBLIC_WEBSITE_URL.replace(/\/+$/, "")}/${locale}/syarat-dan-ketentuan`;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2">
        <Link
          href={accountHref}
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-yellow-500 p-2 text-sm font-semibold text-zinc-300 transition hover:border-yellow-500/40 hover:text-yellow-400"
        >
          <CornerUpLeft className="stroke-3 text-black h-4.5 w-4.5" />
        </Link>

        <div className="space-y-6">
          <div
            className="relative flex min-h-[220px] items-center overflow-hidden rounded-3xl border border-yellow-600/70 bg-black bg-cover bg-bottom sm:min-h-[240px] lg:aspect-[4.4/1]"
            style={{ backgroundImage: "url('/assets/solid-circle-bg.webp')" }}
          >
            <div className=" z-10 w-full space-y-2 p-6 sm:max-w-[68%] sm:p-8 lg:px-[4.5%] lg:py-8">
              <p className="text-sm font-semibold uppercase tracking-wide text-yellow-400 sm:text-lg">
                {referralPage.hero.eyebrow}
              </p>
              <h1 className="text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
                {referralPage.hero.title}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
                {heroDescriptionParts[0]}
                {heroDescriptionParts.length > 1 ? (
                  <>
                    <em>{SOLID_CIRCLE_NAME}</em>
                    {heroDescriptionParts[1]}
                  </>
                ) : null}
              </p>
            </div>

            <div className="pointer-events-none absolute bottom-[10%] right-0 h-[80%] w-1/2 opacity-30 sm:right-[1%] sm:w-[30%] sm:opacity-100">
              <Image
                src="/assets/solid-circle-icon.webp"
                alt=""
                aria-hidden="true"
                fill
                sizes="(min-width: 640px) 30vw, 50vw"
                priority
                className="object-contain object-bottom"
              />
            </div>
          </div>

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
                <ButtonLink
                  href={resolveLocalizedHref(
                    locale,
                    "/client-area/account/kode-referal/daftar",
                  )}
                  className="w-full"
                >
                  {referralPage.registrationLabel}
                </ButtonLink>
                {/* Preview only: dummy dashboard, skips live-account/approval. */}
                {CLIENT_AREA_REFERRAL_DASHBOARD_PREVIEW ? (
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
      </div>
    </div>
  );
}
