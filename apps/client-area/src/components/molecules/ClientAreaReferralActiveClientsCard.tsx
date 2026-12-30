import { ClientAreaReferralChartCard } from "@/components/atoms/ClientAreaReferralChartCard";
import { ClientAreaReferralLegendStat } from "@/components/atoms/ClientAreaReferralLegendStat";
import { ClientAreaReferralWeeklyChart } from "@/components/atoms/ClientAreaReferralWeeklyChart";
import {
  getChartTicks,
  type ReferralDashboardCopy,
} from "@/lib/client-area-referral-dashboard.shared";

type ClientAreaReferralActiveClientsCardProps = {
  /** Unique clients who traded this week. */
  activeClients: number;
  copy: ReferralDashboardCopy;
  validActiveClients: number;
  /** Active clients per day, Monday to Sunday. */
  values: number[];
};

export function ClientAreaReferralActiveClientsCard({
  activeClients,
  copy,
  validActiveClients,
  values,
}: ClientAreaReferralActiveClientsCardProps) {
  const peak = Math.max(...values);

  return (
    <ClientAreaReferralChartCard
      period={copy.period}
      subtitle={copy.activeClients.subtitle}
      title={copy.activeClients.title}
    >
      <div className="flex flex-wrap gap-x-10 gap-y-3 pt-5">
        <ClientAreaReferralLegendStat
          label={copy.activeClients.total}
          markerClassName="bg-yellow-400"
          value={String(activeClients)}
        />

        <ClientAreaReferralLegendStat
          label={copy.activeClients.valid}
          markerClassName="bg-zinc-400"
          value={String(validActiveClients)}
        />
      </div>
      <ClientAreaReferralWeeklyChart
        ariaLabel={copy.activeClients.title}
        days={copy.days}
        emptyMessage={copy.activeClients.empty}
        formatTick={(value) => String(value)}
        kind="bars"
        ticks={getChartTicks(peak, { integerOnly: true, minTop: 1 })}
        values={values}
      />
    </ClientAreaReferralChartCard>
  );
}
