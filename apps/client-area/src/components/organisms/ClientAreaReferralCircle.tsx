"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  CandlestickChart,
  CornerUpLeft,
  House,
  Info,
  Share2,
  Wallet,
} from "lucide-react";

import { ClientAreaReferralStatCard } from "@/components/atoms/ClientAreaReferralStatCard";
import { ClientAreaReferralCodeCard } from "@/components/molecules/ClientAreaReferralCodeCard";
import { ClientAreaReferralMaterialsCard } from "@/components/molecules/ClientAreaReferralMaterialsCard";
import { ClientAreaReferralProgramGuide } from "@/components/molecules/ClientAreaReferralProgramGuide";
import { ClientAreaReferralSidePanel } from "@/components/molecules/ClientAreaReferralSidePanel";
import { ClientAreaReferralDashboard } from "@/components/organisms/ClientAreaReferralDashboard";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { getReferralCircleCopy } from "@/lib/client-area-referral-circle.shared";
import {
  formatReferralBalance,
  formatReferralLot,
  type ReferralDashboardData,
} from "@/lib/client-area-referral-dashboard.shared";
import type { AppLocale } from "@/locales";

const CODE_SECTION_ID = "referral-code";

type TabId = "summary" | "commission" | "info";

const TABS = [
  { id: "summary", Icon: House },
  { id: "commission", Icon: Wallet },
  { id: "info", Icon: Info },
] as const;

export function ClientAreaReferralCircle({
  data,
  locale,
}: {
  data: ReferralDashboardData;
  locale: AppLocale;
}) {
  const [tab, setTab] = useState<TabId>("summary");
  const copy = getReferralCircleCopy(locale);

  function shareCode() {
    setTab("summary");
    // The section only exists once the summary tab has rendered.
    requestAnimationFrame(() =>
      document
        .getElementById(CODE_SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth" }),
    );
  }

  const stats = (
    <div className="grid gap-4 sm:grid-cols-2">
      <ClientAreaReferralStatCard
        hint={copy.stats.balance.hint}
        icon={<Wallet aria-hidden="true" className="h-6 w-6" />}
        label={copy.stats.balance.label}
        value={formatReferralBalance(data.balance)}
      />
      <ClientAreaReferralStatCard
        hint={copy.stats.lot.hint}
        icon={<CandlestickChart aria-hidden="true" className="h-6 w-6" />}
        label={copy.stats.lot.label}
        value={formatReferralLot(data.totalLotSide)}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            aria-label={copy.back}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-yellow-500 text-black transition hover:bg-yellow-400"
            href={resolveLocalizedHref(
              locale,
              "/client-area/account/kode-referal",
            )}
            prefetch={false}
          >
            <CornerUpLeft aria-hidden="true" className="h-5 w-5 stroke-3" />
          </Link>
          <div className="flex min-w-0 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-4">
            <h1 className="text-xl font-bold leading-tight text-white sm:text-3xl">
              {copy.title}
            </h1>
            <span className="shrink-0 rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-400">
              {copy.sampleBadge}
            </span>
          </div>
        </div>
        {/* Phones already get the same button inside the banner below. */}
        <button
          className="hidden shrink-0 items-center gap-2 text-sm font-medium text-zinc-300 hover:text-yellow-400 sm:inline-flex"
          onClick={() => setTab("info")}
          type="button"
        >
          <Info aria-hidden="true" className="h-4 w-4" />
          {copy.howItWorks}
        </button>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-yellow-600/60 bg-black">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{
            backgroundImage: "url('/assets/banner-refferal-code.webp')",
          }}
        />
        <div className="relative mx-4 mt-4 aspect-[1932/1100] sm:mx-6 sm:mt-6 md:absolute md:inset-y-4 md:right-[3%] md:m-0 md:aspect-auto md:w-1/2">
          <Image
            alt=""
            className="object-contain object-bottom md:object-right-bottom"
            fill
            priority
            sizes="(min-width: 68px) 50vw, 100vw"
            src="/assets/avatar-refferal-code.webp"
          />
        </div>

        <div className="relative space-y-4 p-6 sm:p-10 md:flex md:min-h-[260px] md:w-1/2 md:flex-col md:justify-center">
          <h2 className="text-2xl font-bold leading-tight text-white lg:text-4xl">
            {copy.hero.title}
          </h2>
          <p className="text-sm text-zinc-200 lg:text-lg">
            {copy.hero.description}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex items-center gap-2 rounded-full border border-yellow-500 bg-black/60 px-5 py-3 text-sm font-bold text-white hover:text-yellow-400"
              onClick={() => setTab("info")}
              type="button"
            >
              <Info aria-hidden="true" className="h-4 w-4" />
              {copy.howItWorks}
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-full bg-yellow-400 px-5 py-3 text-sm font-bold text-black hover:bg-yellow-300"
              onClick={shareCode}
              type="button"
            >
              <Share2 aria-hidden="true" className="h-4 w-4" />
              {copy.hero.share}
            </button>
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-3 gap-1 rounded-2xl border border-yellow-500/70 bg-zinc-900/80 p-1.5 sm:inline-flex sm:w-auto sm:rounded-full">
        {TABS.map(({ id, Icon }) => (
          <button
            aria-pressed={tab === id}
            className={`inline-flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center text-xs font-bold leading-tight transition sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:py-3 sm:text-sm ${
              tab === id
                ? "bg-yellow-400 text-black"
                : "text-zinc-400 hover:text-white"
            }`}
            key={id}
            onClick={() => setTab(id)}
            type="button"
          >
            <Icon aria-hidden="true" className="h-4 w-4" />
            {copy.tabs[id]}
          </button>
        ))}
      </div>

      {tab === "summary" ? (
        <>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-6">
              <ClientAreaReferralCodeCard copy={copy} id={CODE_SECTION_ID} />
              {stats}
              <ClientAreaReferralMaterialsCard copy={copy} />
            </div>
            <ClientAreaReferralSidePanel copy={copy} />
          </div>
        </>
      ) : null}

      {tab === "commission" ? (
        <ClientAreaReferralDashboard data={data} locale={locale} />
      ) : null}

      {tab === "info" ? <ClientAreaReferralProgramGuide copy={copy} /> : null}
    </div>
  );
}
