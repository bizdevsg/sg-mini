"use client";

import Image from "next/image";
import Link from "next/link";

import { ClientAreaReferralProgramInfo } from "@/components/organisms/ClientAreaReferralProgramInfo";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:gap-2">
        <Link
          href={accountHref}
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-yellow-500 p-2 text-sm font-semibold text-zinc-300 transition hover:border-yellow-500/40 hover:text-yellow-400"
        >
          <CornerUpLeft className="stroke-3 text-black h-4.5 w-4.5" />
        </Link>

        <div className="w-full min-w-0 space-y-6">
          <div
            className="relative flex min-h-[220px] w-full items-center overflow-hidden rounded-3xl border border-yellow-600/70 bg-black bg-cover bg-bottom sm:min-h-[240px] lg:aspect-[4.4/1]"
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

          <ClientAreaReferralProgramInfo locale={locale} showDashboardLink />
        </div>
      </div>
    </div>
  );
}
