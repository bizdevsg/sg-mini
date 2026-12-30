import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ClientAreaReferralOverview } from "@/components/organisms/ClientAreaReferralOverview";
import { ClientAreaShell } from "@/components/organisms/ClientAreaShell";
import { requireClientAreaSession } from "@/lib/client-area-auth";
import { CLIENT_AREA_REFERRAL_DASHBOARD_PREVIEW } from "@/lib/client-area-features";
import { getClientAreaBreakingNews } from "@/lib/client-area-news";
import {
  DUMMY_REFERRAL_LEADS,
  getDummyReferralClients,
  getReferralOverviewCopy,
} from "@/lib/client-area-referral-overview.shared";
import { buildPrivateMetadata } from "@/lib/metadata";
import {
  assertValidLocale,
  generateClientAreaStaticParams,
  getClientAreaSeoLabel,
  type ClientAreaSubpageProps,
} from "@/app/[locales]/client-area/client-area-page.shared";

export function generateStaticParams() {
  return generateClientAreaStaticParams();
}

export async function generateMetadata({
  params,
}: ClientAreaSubpageProps): Promise<Metadata> {
  const { locales } = await params;
  assertValidLocale(locales);
  const copy = getReferralOverviewCopy(locales);

  return buildPrivateMetadata({
    title: `${copy.title} | ${getClientAreaSeoLabel(locales)}`,
    description: copy.description,
    locale: locales,
    path: `/${locales}/client-area/account/kode-referal/klien-leads`,
  });
}

export default async function ReferralClientsLeadsPage({
  params,
}: ClientAreaSubpageProps) {
  const { locales } = await params;
  assertValidLocale(locales);
  await requireClientAreaSession(locales);

  // Dummy rows and no live-account/approval check: preview builds only.
  if (!CLIENT_AREA_REFERRAL_DASHBOARD_PREVIEW) {
    redirect(`/${locales}/client-area/account`);
  }

  const breakingNews = await getClientAreaBreakingNews(locales);

  return (
    <ClientAreaShell
      activeTab="account"
      breakingNews={breakingNews}
      locale={locales}
    >
      {/* Dummy data: v1/ca has no referral clients/leads endpoint yet. */}
      <ClientAreaReferralOverview
        clients={getDummyReferralClients(new Date())}
        isSample
        leads={DUMMY_REFERRAL_LEADS}
        locale={locales}
      />
    </ClientAreaShell>
  );
}
