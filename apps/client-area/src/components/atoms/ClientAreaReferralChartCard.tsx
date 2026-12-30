import type { ReactNode } from "react";

import { ClientAreaReferralBadge } from "@/components/atoms/ClientAreaReferralBadge";

type ClientAreaReferralChartCardProps = {
  children: ReactNode;
  period: string;
  subtitle: string;
  title: string;
};

export function ClientAreaReferralChartCard({
  children,
  period,
  subtitle,
  title,
}: ClientAreaReferralChartCardProps) {
  return (
    <section className="min-w-0 rounded-3xl border border-white/10 bg-zinc-900/70 p-5 backdrop-blur-lg sm:p-7">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div className="min-w-0">
          <h3 className="text-xl font-semibold text-white">{title}</h3>
          <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
        </div>
        <ClientAreaReferralBadge tone="period">{period}</ClientAreaReferralBadge>
      </div>
      {children}
    </section>
  );
}
