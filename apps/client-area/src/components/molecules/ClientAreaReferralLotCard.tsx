import { ClientAreaReferralChartCard } from "@/components/atoms/ClientAreaReferralChartCard";
import { ClientAreaReferralLegendStat } from "@/components/atoms/ClientAreaReferralLegendStat";
import { ClientAreaReferralWeeklyChart } from "@/components/atoms/ClientAreaReferralWeeklyChart";
import {
  formatReferralLot,
  getChartTicks,
  type ReferralDashboardCopy,
} from "@/lib/client-area-referral-dashboard.shared";

type ClientAreaReferralLotCardProps = {
  copy: ReferralDashboardCopy;
  /** Lot side per day, Monday to Sunday. */
  values: number[];
};

export function ClientAreaReferralLotCard({
  copy,
  values,
}: ClientAreaReferralLotCardProps) {
  const weekTotal = values.reduce((sum, value) => sum + value, 0);

  return (
    <ClientAreaReferralChartCard
      period={copy.period}
      subtitle={copy.lotContribution.subtitle}
      title={copy.lotContribution.title}
    >
      <div className="flex flex-wrap gap-x-10 gap-y-3 pt-5">
        <ClientAreaReferralLegendStat
          label={copy.lotContribution.thisWeek}
          markerClassName="bg-yellow-400"
          value={formatReferralLot(weekTotal, 2)}
        />
      </div>
      <ClientAreaReferralWeeklyChart
        ariaLabel={copy.lotContribution.title}
        days={copy.days}
        formatTick={(value) => value.toFixed(1)}
        kind="line"
        ticks={getChartTicks(Math.max(...values), { minTop: 1 })}
        values={values}
      />
    </ClientAreaReferralChartCard>
  );
}
