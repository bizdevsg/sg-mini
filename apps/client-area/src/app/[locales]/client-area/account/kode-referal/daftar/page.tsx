import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ClientAreaReferralRegistration } from "@/components/organisms/ClientAreaReferralRegistration";
import { ClientAreaShell } from "@/components/organisms/ClientAreaShell";
import { requireClientAreaSession } from "@/lib/client-area-auth";
import { CLIENT_AREA_REFERRAL_ENABLED } from "@/lib/client-area-features";
import { buildPrivateMetadata } from "@/lib/metadata";
import { getMessages } from "@/locales";
import { assertValidLocale, generateClientAreaStaticParams, type ClientAreaSubpageProps } from "@/app/[locales]/client-area/client-area-page.shared";

export function generateStaticParams() {
  return generateClientAreaStaticParams();
}

export async function generateMetadata({ params }: ClientAreaSubpageProps): Promise<Metadata> {
  const { locales } = await params;
  assertValidLocale(locales);
  const copy = getMessages(locales).clientArea.referralPage;
  return buildPrivateMetadata({
    title: copy.registration.title,
    description: copy.description,
    locale: locales,
    path: `/${locales}/client-area/account/kode-referal/daftar`,
  });
}

export default async function ReferralRegistrationPage({ params }: ClientAreaSubpageProps) {
  const { locales } = await params;
  assertValidLocale(locales);
  await requireClientAreaSession(locales);
  if (!CLIENT_AREA_REFERRAL_ENABLED) redirect(`/${locales}/client-area/account`);

  return (
    <ClientAreaShell activeTab="account" locale={locales}>
      <ClientAreaReferralRegistration locale={locales} />
    </ClientAreaShell>
  );
}
