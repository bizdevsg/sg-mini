"use client";

import { ClientAreaRegulerHomeCookieConsentBanner } from "@/components/organisms/ClientAreaRegulerHomeCookieConsentBanner";
import { ClientAreaRegulerTawkChatWidget } from "@/components/providers/ClientAreaRegulerTawkChatWidget";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerLocalizedLayoutEnhancementsProps = {
  locale: AppLocale;
  shouldShowCookieConsent: boolean;
  /** Resolved on the server from the admin switch (see isTawkChatEnabled). */
  tawkChatEnabled: boolean;
};

export function ClientAreaRegulerLocalizedLayoutEnhancements({
  locale,
  shouldShowCookieConsent,
  tawkChatEnabled,
}: ClientAreaRegulerLocalizedLayoutEnhancementsProps) {
  return (
    <>
      <ClientAreaRegulerTawkChatWidget
        canEnable={tawkChatEnabled}
        enabledInitially={tawkChatEnabled && !shouldShowCookieConsent}
        locale={locale}
      />
      {shouldShowCookieConsent ? (
        <ClientAreaRegulerHomeCookieConsentBanner locale={locale} />
      ) : null}
    </>
  );
}
