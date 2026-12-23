import { Check, Coins, Link2, UserPlus } from "lucide-react";

import { ClientAreaReferralStatCard } from "@/components/atoms/ClientAreaReferralStatCard";
import {
  formatReferralBalance,
  formatReferralLot,
  type ReferralDashboardCopy,
  type ReferralDashboardData,
} from "@/lib/client-area-referral-dashboard.shared";

type ClientAreaReferralStatsGridProps = {
  copy: ReferralDashboardCopy;
  data: ReferralDashboardData;
};

export function ClientAreaReferralStatsGrid({
  copy,
  data,
}: ClientAreaReferralStatsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <ClientAreaReferralStatCard
        icon={<Coins aria-hidden="true" className="h-6 w-6" />}
        label={copy.balance.label}
        value={formatReferralBalance(data.balance)}
      />
      <ClientAreaReferralStatCard
        icon={<Link2 aria-hidden="true" className="h-6 w-6" />}
        label={copy.totalLotSide.label}
        value={formatReferralLot(data.totalLotSide)}
      />
      <ClientAreaReferralStatCard
        icon={<Check aria-hidden="true" className="h-6 w-6" />}
        label={copy.totalClients.label}
        value={String(data.totalClients)}
      />
      <ClientAreaReferralStatCard
        icon={<UserPlus aria-hidden="true" className="h-6 w-6" />}
        label={copy.totalLeads.label}
        value={String(data.totalLeads)}
      />
    </div>
  );
}
