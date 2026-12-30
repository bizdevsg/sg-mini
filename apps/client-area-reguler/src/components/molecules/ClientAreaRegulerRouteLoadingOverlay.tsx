"use client";

import { usePathname } from "next/navigation";

import { ClientAreaRegulerLoadingOverlay } from "@/components/molecules/ClientAreaRegulerLoadingOverlay";
import {
  DEFAULT_LOCALE,
  getMessages,
  isSupportedLocale,
} from "@/locales";

type ClientAreaRegulerRouteLoadingOverlayProps = {
  localeSegmentIndex?: number;
};

export function ClientAreaRegulerRouteLoadingOverlay({
  localeSegmentIndex = 0,
}: ClientAreaRegulerRouteLoadingOverlayProps) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const localeSegment = segments[localeSegmentIndex];
  const locale =
    localeSegment && isSupportedLocale(localeSegment)
      ? localeSegment
      : DEFAULT_LOCALE;
  const messages = getMessages(locale);

  return (
    <ClientAreaRegulerLoadingOverlay
      brandLabel={messages.app.brandWordmark}
      logoAlt={messages.footer.logoAlt}
      title={messages.loadingOverlay.title}
      description={messages.loadingOverlay.description}
    />
  );
}
