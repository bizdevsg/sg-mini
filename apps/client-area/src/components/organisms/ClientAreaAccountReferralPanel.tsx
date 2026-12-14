"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useClientAreaAccountMode } from "@/components/providers/ClientAreaAccountModeProvider";
import { useClientAreaProfile } from "@/components/providers/ClientAreaProfileProvider";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { resolveClientAreaAccountId } from "@/lib/client-area-profile.shared";
import { PUBLIC_REGISTER_URL } from "@/lib/env";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaAccountReferralPanelProps = {
  locale: AppLocale;
};

export function ClientAreaAccountReferralPanel({
  locale,
}: ClientAreaAccountReferralPanelProps) {
  const { clientArea } = getMessages(locale);
  const { accountMode } = useClientAreaAccountMode();
  const profile = useClientAreaProfile();
  const [copiedField, setCopiedField] = useState<"code" | "link" | null>(
    null,
  );
  const accountHref = resolveLocalizedHref(locale, "/client-area/account");
  const referralPage = clientArea.referralPage;
  const referralCode = resolveClientAreaAccountId(profile, accountMode);
  const referralUrl = `${PUBLIC_REGISTER_URL}${PUBLIC_REGISTER_URL.includes("?") ? "&" : "?"
    }ref=${encodeURIComponent(referralCode)}`;

  async function copyValue(field: "code" | "link", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  }

  return (
    <div className="space-y-8">
      <Link
        href={accountHref}
        prefetch={false}
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-yellow-500/40 hover:text-yellow-400"
      >
        <FontAwesomeIcon icon={["fas", "chevron-left"]} className="text-xs" />
        <span>{clientArea.accountPage.backLabel}</span>
      </Link>

      <div className="overflow-hidden rounded-3xl border border-white/10">
        <Image
          src="/assets/referral-banner.webp"
          alt={referralPage.hero.title.replace("\n", " ")}
          width={1712}
          height={640}
          priority
          className="h-auto w-full"
        />
      </div>

      <section
        aria-labelledby="referral-access-title"
        className="overflow-hidden rounded-2xl border border-yellow-500/20 bg-gradient-to-br from-yellow-500/[0.12] via-zinc-950 to-zinc-950"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 sm:px-7">
          <FontAwesomeIcon
            icon={["fas", "link"]}
            className="text-yellow-400"
          />
          <h2 id="referral-access-title" className="font-semibold text-white">
            {referralPage.accessTitle}
          </h2>
        </div>

        <div className="divide-y divide-white/10 px-5 sm:px-7">
          <div className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {referralPage.codeLabel}
              </p>
              <p className="mt-2 font-mono text-xl font-bold tracking-[0.16em] text-white sm:text-2xl">
                {referralCode}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyValue("code", referralCode)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-yellow-500/30 px-4 text-sm font-semibold text-yellow-300 transition hover:border-yellow-400/60 hover:bg-yellow-500/10"
            >
              <FontAwesomeIcon
                icon={["fas", copiedField === "code" ? "check" : "copy"]}
              />
              {copiedField === "code"
                ? referralPage.copiedLabel
                : referralPage.copyLabel}
            </button>
          </div>

          <div className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {referralPage.linkLabel}
              </p>
              <p className="mt-2 truncate text-sm text-zinc-300 sm:text-base">
                {referralUrl}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyValue("link", referralUrl)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-semibold text-zinc-200 transition hover:border-yellow-500/40 hover:text-yellow-300"
            >
              <FontAwesomeIcon
                icon={["fas", copiedField === "link" ? "check" : "copy"]}
              />
              {copiedField === "link"
                ? referralPage.copiedLabel
                : referralPage.copyLinkLabel}
            </button>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="referral-steps-title"
        className="rounded-[2rem] bg-zinc-900 px-6 py-8 sm:px-10"
      >
        <h2
          id="referral-steps-title"
          className="text-center text-xl font-bold text-white sm:text-2xl"
        >
          {referralPage.stepsTitle}
        </h2>
        <ol className="mx-auto mt-8 max-w-4xl">
          {referralPage.steps.map((step, index) => (
            <li
              key={step}
              className="flex items-start gap-4 border-b border-dashed border-yellow-500/60 py-5 last:border-b-0 sm:items-center"
            >
              <span className="w-6 shrink-0 text-2xl font-bold text-yellow-400">
                {index + 1}
              </span>
              <p className="text-sm leading-6 text-zinc-100 sm:text-lg">
                {step}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="flex flex-col items-center gap-8 pt-2 text-center">
        <p className="max-w-4xl text-base leading-8 text-white sm:text-xl">
          {referralPage.closing}
        </p>
        <Link
          href={referralUrl}
          prefetch={false}
          className="inline-flex min-h-14 w-full max-w-sm items-center justify-center rounded-full bg-gradient-to-b from-yellow-400 to-orange-400 px-8 text-lg font-bold text-zinc-950 transition hover:brightness-110"
        >
          {referralPage.hero.cta}
        </Link>
      </footer>
    </div>
  );
}
