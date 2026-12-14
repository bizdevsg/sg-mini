import type { Metadata } from "next";

import { ClientAreaAccountView } from "@/components/organisms/ClientAreaAccountView";
import { ClientAreaTradePilotConnectionCard } from "@/components/organisms/ClientAreaTradePilotConnectionCard";
import { requireClientAreaSession } from "@/lib/client-area-auth";
import { isTradePilotEnabled } from "@/lib/client-area-config";
import { getClientAreaBreakingNews } from "@/lib/client-area-news";
import { getTradePilotAccessContext } from "@/lib/trade-pilot/trade-pilot-access";
import {
  getTradePilotLinkStatus,
  parseTradePilotLinkResult,
} from "@/lib/trade-pilot/trade-pilot-link";
import { getMessages, type AppLocale } from "@/locales";
import {
  assertValidLocale,
  buildClientAreaSubpageMetadata,
  generateClientAreaStaticParams,
  type ClientAreaSubpageProps,
} from "@/app/[locales]/client-area/client-area-page.shared";

type ClientAreaAccountPageProps = ClientAreaSubpageProps & {
  searchParams: Promise<{ tp_link?: string | string[] }>;
};

/** Kartu "Akun Terhubung" TradePilot.id; tidak dirender bila TP mati / nasabah tidak berhak / SGB-TP tak terjangkau. */
async function getTradePilotConnectionSection(locale: AppLocale, tpLink: string | string[] | undefined) {
  if (!(await isTradePilotEnabled())) return null;
  const access = await getTradePilotAccessContext();
  const link = await getTradePilotLinkStatus(access, locale);
  if (!link) return null;
  return (
    <ClientAreaTradePilotConnectionCard
      connectHref={`/api/client-area/trade-pilot/connect?returnTo=account&lang=${locale}`}
      connection={{
        status: link.status,
        required: link.required,
        emailMasked: link.account?.emailMasked ?? null,
        linkedAt: link.linkedAt,
      }}
      copy={getMessages(locale).clientArea.tradePilotPage.link}
      locale={locale}
      result={parseTradePilotLinkResult(tpLink)}
    />
  );
}

export function generateStaticParams() {
  return generateClientAreaStaticParams();
}

export async function generateMetadata({
  params,
}: ClientAreaAccountPageProps): Promise<Metadata> {
  const { locales } = await params;
  assertValidLocale(locales);

  return buildClientAreaSubpageMetadata(locales, "account");
}

export default async function ClientAreaAccountPage({
  params,
  searchParams,
}: ClientAreaAccountPageProps) {
  const { locales } = await params;
  assertValidLocale(locales);
  await requireClientAreaSession(locales);
  const { tp_link: tpLink } = await searchParams;
  const [breakingNews, tradePilotConnection] = await Promise.all([
    getClientAreaBreakingNews(locales),
    getTradePilotConnectionSection(locales, tpLink),
  ]);

  return (
    <ClientAreaAccountView
      breakingNews={breakingNews}
      locale={locales}
      tradePilotConnection={tradePilotConnection}
    />
  );
}
