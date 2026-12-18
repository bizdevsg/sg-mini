import type { ReactNode } from "react";

import { ClientAreaAdminFrame } from "@/components/organisms/ClientAreaAdminFrame";
import type { ClientAreaNewsNotification } from "@/components/molecules/ClientAreaNotificationMenu";
import type { AppLocale } from "@/locales";

type PageTemplateProps = {
  children: ReactNode;
  locale: AppLocale;
  newsNotifications?: ClientAreaNewsNotification[];
  tradePilotEnabled: boolean;
};

export function PageTemplate({
  children,
  locale,
  newsNotifications,
  tradePilotEnabled,
}: PageTemplateProps) {
  return (
    <ClientAreaAdminFrame
      locale={locale}
      newsNotifications={newsNotifications}
      tradePilotEnabled={tradePilotEnabled}
    >
      {children}
    </ClientAreaAdminFrame>
  );
}
