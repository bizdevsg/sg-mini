import type { ReactNode } from "react";

import { ClientAreaRegulerAdminFrame } from "@/components/organisms/ClientAreaRegulerAdminFrame";
import type { AppLocale } from "@/locales";

type ClientAreaRegulerPageTemplateProps = {
  children: ReactNode;
  locale: AppLocale;
  tradePilotEnabled: boolean;
};

export function ClientAreaRegulerPageTemplate({
  children,
  locale,
  tradePilotEnabled,
}: ClientAreaRegulerPageTemplateProps) {
  return (
    <ClientAreaRegulerAdminFrame
      locale={locale}
      tradePilotEnabled={tradePilotEnabled}
    >
      {children}
    </ClientAreaRegulerAdminFrame>
  );
}
