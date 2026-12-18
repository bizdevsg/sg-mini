import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { ClientAreaRegulerPageTemplate } from "@/components/layouts/ClientAreaRegulerPageTemplate";
import { ClientAreaRegulerLoginDisclaimerModal } from "@/components/molecules/ClientAreaRegulerLoginDisclaimerModal";
import { ClientAreaRegulerViewOnlyDisclaimer } from "@/components/organisms/ClientAreaRegulerViewOnlyDisclaimer";
import { ClientAreaRegulerAccountModeProvider } from "@/components/providers/ClientAreaRegulerAccountModeProvider";
import { ClientAreaRegulerProfileProvider } from "@/components/providers/ClientAreaRegulerProfileProvider";
import { ClientAreaRegulerSessionEndedNotice } from "@/components/providers/ClientAreaRegulerSessionEndedNotice";
import { ClientAreaRegulerSessionTimeout } from "@/components/providers/ClientAreaRegulerSessionTimeout";
import { ClientAreaRegulerTokenRefresh } from "@/components/providers/ClientAreaRegulerTokenRefresh";
import {
  CLIENT_AREA_ACCOUNT_MODE_COOKIE,
  resolveAvailableClientAreaAccountMode,
} from "@/lib/client-area-account-mode";
import { getClientAreaSessionState } from "@/lib/client-area-auth";
import { getWebsiteFeatureConfig } from "@/lib/client-area-config";
import { getMessages, isSupportedLocale, type AppLocale } from "@/locales";

type ClientAreaLayoutProps = {
  children: ReactNode;
  params: Promise<{ locales: string }>;
};

export const dynamic = "force-dynamic";

export default async function ClientAreaLayout({
  children,
  params,
}: ClientAreaLayoutProps) {
  const featureConfig = await getWebsiteFeatureConfig();

  if (!featureConfig.clientAreaEnabled) {
    notFound();
  }

  const { locales } = await params;

  const cookieStore = await cookies();
  const savedAccountMode = cookieStore.get(CLIENT_AREA_ACCOUNT_MODE_COOKIE)?.value;
  const session = await getClientAreaSessionState();
  // First visit (no saved choice): open the Real account when the customer has
  // one, like the mobile app; otherwise fall back to Demo.
  const initialAccountMode = resolveAvailableClientAreaAccountMode(
    savedAccountMode ?? (session.profile?.accountIds.real ? "real" : "demo"),
    session.profile?.accountIds ?? { demo: null, real: null },
  );

  if (!isSupportedLocale(locales)) {
    return (
      <ClientAreaRegulerAccountModeProvider initialAccountMode={initialAccountMode}>
        {children}
      </ClientAreaRegulerAccountModeProvider>
    );
  }

  const locale: AppLocale = locales;
  const { viewOnlyDisclaimer } = getMessages(locale).clientArea;

  const disclaimer = (
    <ClientAreaRegulerViewOnlyDisclaimer
      body={viewOnlyDisclaimer.body}
      hideOnTradePilot
      label={viewOnlyDisclaimer.label}
    />
  );

  if (!session.isAuthenticated || !session.profile) {
    return (
      <ClientAreaRegulerAccountModeProvider
        key="signed-out"
        initialAccountMode={initialAccountMode}
        persistOnMount={false}
      >
        <div className="flex min-h-dvh flex-col bg-black">
          <div className="flex min-h-0 flex-1">{children}</div>
          {disclaimer}
        </div>
      </ClientAreaRegulerAccountModeProvider>
    );
  }

  return (
    <ClientAreaRegulerAccountModeProvider
      key="signed-in"
      initialAccountMode={initialAccountMode}
    >
      <ClientAreaRegulerProfileProvider profile={session.profile}>
        <ClientAreaRegulerPageTemplate
          locale={locale}
          tradePilotEnabled={featureConfig.tradePilotEnabled}
        >
          <ClientAreaRegulerSessionTimeout locale={locale} />
          <ClientAreaRegulerTokenRefresh sessionIssuedAtMs={session.sessionIssuedAtMs ?? 0} />
          <ClientAreaRegulerSessionEndedNotice locale={locale} />
          <ClientAreaRegulerLoginDisclaimerModal
            acknowledgeLabel={viewOnlyDisclaimer.acknowledgeLabel}
            body={viewOnlyDisclaimer.body}
            sessionIssuedAtMs={session.sessionIssuedAtMs ?? 0}
            title={viewOnlyDisclaimer.modalTitle}
          />
          {children}
          {disclaimer}
        </ClientAreaRegulerPageTemplate>
      </ClientAreaRegulerProfileProvider>
    </ClientAreaRegulerAccountModeProvider>
  );
}
