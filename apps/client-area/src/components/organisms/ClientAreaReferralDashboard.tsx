import { ClientAreaReferralActiveClientsCard } from "@/components/molecules/ClientAreaReferralActiveClientsCard";
import { ClientAreaReferralDashboardHeader } from "@/components/molecules/ClientAreaReferralDashboardHeader";
import { ClientAreaReferralLotCard } from "@/components/molecules/ClientAreaReferralLotCard";
import { ClientAreaReferralStatsGrid } from "@/components/molecules/ClientAreaReferralStatsGrid";
import { ClientAreaReferralSummaryHeader } from "@/components/molecules/ClientAreaReferralSummaryHeader";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import {
  getReferralDashboardCopy,
  normalizeReferralWeek,
  type ReferralDashboardData,
} from "@/lib/client-area-referral-dashboard.shared";
import type { AppLocale } from "@/locales";

const SUMMARY_HEADING_ID = "referral-summary-title";

type ClientAreaReferralDashboardProps = {
  data: ReferralDashboardData;
  locale: AppLocale;
};

export function ClientAreaReferralDashboard({
  data,
  locale,
}: ClientAreaReferralDashboardProps) {
  const copy = getReferralDashboardCopy(locale);
  const week = normalizeReferralWeek(data.weekly);

  return (
    <div className="space-y-8">
      <ClientAreaReferralDashboardHeader
        backHref={resolveLocalizedHref(
          locale,
          "/client-area/account/kode-referal",
        )}
        backLabel={copy.back}
        howItWorksLabel={copy.howItWorks}
        title={copy.title}
      />

      <section aria-labelledby={SUMMARY_HEADING_ID} className="space-y-5">
        <ClientAreaReferralSummaryHeader
          actionHref={resolveLocalizedHref(
            locale,
            "/client-area/account/kode-referal/klien-leads",
          )}
          actionLabel={copy.clientsLeadsLabel}
          headingId={SUMMARY_HEADING_ID}
          sampleBadge={data.isSample ? copy.sampleBadge : undefined}
          title={copy.summaryTitle}
        />

        <ClientAreaReferralStatsGrid copy={copy} data={data} />
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <ClientAreaReferralActiveClientsCard
          copy={copy}
          validActiveClients={data.validActiveClients}
          values={week.map((day) => day.activeClients)}
        />
        <ClientAreaReferralLotCard
          copy={copy}
          values={week.map((day) => day.lotSide)}
        />
      </div>
    </div>
  );
}
