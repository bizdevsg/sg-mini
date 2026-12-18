import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

import { PageTemplate } from "@/components/layouts/PageTemplate";
import { ClientAreaLoginDisclaimerModal } from "@/components/molecules/ClientAreaLoginDisclaimerModal";
import { ClientAreaViewOnlyDisclaimer } from "@/components/organisms/ClientAreaViewOnlyDisclaimer";
import { ClientAreaAccountModeProvider } from "@/components/providers/ClientAreaAccountModeProvider";
import { ClientAreaAccountSummarySourceProvider } from "@/components/providers/ClientAreaAccountSummarySourceProvider";
import { ClientAreaProfileProvider } from "@/components/providers/ClientAreaProfileProvider";
import { ClientAreaSessionEndedNotice } from "@/components/providers/ClientAreaSessionEndedNotice";
import { ClientAreaSessionTimeout } from "@/components/providers/ClientAreaSessionTimeout";
import { ClientAreaTokenRefresh } from "@/components/providers/ClientAreaTokenRefresh";
import {
  CLIENT_AREA_ACCOUNT_MODE_COOKIE,
  resolveAvailableClientAreaAccountMode,
} from "@/lib/client-area-account-mode";
import { getClientAreaSessionState } from "@/lib/client-area-auth";
import { getWebsiteFeatureConfig } from "@/lib/client-area-config";
import { ACCOUNT_SUMMARY_SOURCE } from "@/lib/env";
import { getNewsFeed } from "@/lib/news";
import { getMessages, isSupportedLocale, type AppLocale } from "@/locales";

const NEWS_NOTIFICATION_LIMIT = 5;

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
      <ClientAreaAccountModeProvider initialAccountMode={initialAccountMode}>
        {children}
      </ClientAreaAccountModeProvider>
    );
  }

  const locale: AppLocale = locales;
  const { viewOnlyDisclaimer } = getMessages(locale).clientArea;

  const disclaimer = (
    <ClientAreaViewOnlyDisclaimer
      body={viewOnlyDisclaimer.body}
      hideOnTradePilot
      label={viewOnlyDisclaimer.label}
    />
  );

  if (!session.isAuthenticated || !session.profile) {
    return (
      <ClientAreaAccountModeProvider
        key="signed-out"
        initialAccountMode={initialAccountMode}
        persistOnMount={false}
      >
        <div className="flex min-h-dvh flex-col bg-black">
          <div className="flex min-h-0 flex-1">{children}</div>
          {disclaimer}
        </div>
      </ClientAreaAccountModeProvider>
    );
  }

  // Berita terbaru ikut tampil di menu notifikasi; gagal ambil feed tidak boleh memblokir layout.
  const newsFeed = await getNewsFeed(locale, NEWS_NOTIFICATION_LIMIT).catch(
    () => ({ articles: [] }),
  );
  const newsNotifications = newsFeed.articles.map((article) => ({
    id: article.id,
    publishedAt: article.publishedAt,
    slug: article.slug,
    summary: article.summary,
    title: article.title,
  }));

  return (
    <ClientAreaAccountModeProvider
      key="signed-in"
      initialAccountMode={initialAccountMode}
    >
      <ClientAreaProfileProvider profile={session.profile}>
        <ClientAreaAccountSummarySourceProvider source={ACCOUNT_SUMMARY_SOURCE}>
          <PageTemplate
            locale={locale}
            newsNotifications={newsNotifications}
            tradePilotEnabled={featureConfig.tradePilotEnabled}
          >
            <ClientAreaSessionTimeout locale={locale} />
            <ClientAreaTokenRefresh
              sessionIssuedAtMs={session.sessionIssuedAtMs ?? 0}
            />
            <ClientAreaSessionEndedNotice locale={locale} />
            <ClientAreaLoginDisclaimerModal
              acknowledgeLabel={viewOnlyDisclaimer.acknowledgeLabel}
              body={viewOnlyDisclaimer.body}
              sessionIssuedAtMs={session.sessionIssuedAtMs ?? 0}
              title={viewOnlyDisclaimer.modalTitle}
            />
            {children}
            {disclaimer}
          </PageTemplate>
        </ClientAreaAccountSummarySourceProvider>
      </ClientAreaProfileProvider>
    </ClientAreaAccountModeProvider>
  );
}
