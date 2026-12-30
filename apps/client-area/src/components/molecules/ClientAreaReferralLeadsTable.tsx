import { ClientAreaReferralDetailAction } from "@/components/atoms/ClientAreaReferralDetailAction";
import { ClientAreaReferralPillButton } from "@/components/atoms/ClientAreaReferralPillButton";
import { ClientAreaReferralStatusBadge } from "@/components/atoms/ClientAreaReferralStatusBadge";
import {
  REFERRAL_LEAD_STATUSES,
  formatReferralDateTime,
  type ReferralLead,
  type ReferralLeadStatusFilter,
  type ReferralOverviewCopy,
} from "@/lib/client-area-referral-overview.shared";
import type { AppLocale } from "@/locales";

type ClientAreaReferralLeadsTableProps = {
  copy: ReferralOverviewCopy;
  emptyMessage: string;
  leads: ReferralLead[];
  locale: AppLocale;
  onStatusChange: (status: ReferralLeadStatusFilter) => void;
  status: ReferralLeadStatusFilter;
};

const FILTERS: ReferralLeadStatusFilter[] = ["all", ...REFERRAL_LEAD_STATUSES];
const HEAD_CELL = "px-5 py-4 font-semibold first:rounded-l-xl last:rounded-r-xl";
const BODY_CELL = "px-5 py-6 align-middle";

export function ClientAreaReferralLeadsTable({
  copy,
  emptyMessage,
  leads,
  locale,
  onStatusChange,
  status,
}: ClientAreaReferralLeadsTableProps) {
  const columns = copy.leads.columns;

  return (
    <div className="space-y-5">
      <div
        aria-label={copy.leads.filterLabel}
        className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3"
        role="group"
      >
        {FILTERS.map((filter) => (
          <ClientAreaReferralPillButton
            active={filter === status}
            key={filter}
            onClick={() => onStatusChange(filter)}
            variant="chip"
          >
            {copy.leads.filters[filter]}
          </ClientAreaReferralPillButton>
        ))}
      </div>

      {leads.length === 0 ? (
        <p className="py-12 text-center text-sm text-zinc-400">{emptyMessage}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[56rem] text-left text-sm text-zinc-100">
            <thead className="bg-zinc-800/80">
              <tr>
                <th className={HEAD_CELL} scope="col">{columns.name}</th>
                <th className={HEAD_CELL} scope="col">{columns.contact}</th>
                <th className={HEAD_CELL} scope="col">{columns.registered}</th>
                <th className={HEAD_CELL} scope="col">{columns.status}</th>
                <th className={HEAD_CELL} scope="col">{columns.nextStep}</th>
                <th className={HEAD_CELL} scope="col">{columns.action}</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr className="border-b border-white/5 last:border-b-0" key={lead.id}>
                  <td className={BODY_CELL}>
                    <p className="font-semibold text-white">{lead.name}</p>
                    <p className="text-xs text-zinc-400">
                      {lead.accountType === "live"
                        ? copy.leads.accountLive
                        : copy.leads.accountDemo}
                    </p>
                  </td>
                  <td className={BODY_CELL}>
                    <p>{lead.email}</p>
                    <p className="text-zinc-400">{lead.phone}</p>
                  </td>
                  <td className={`${BODY_CELL} whitespace-nowrap`}>
                    {formatReferralDateTime(lead.registeredAt, locale)}
                  </td>
                  <td className={BODY_CELL}>
                    <ClientAreaReferralStatusBadge
                      label={copy.leads.statusLabels[lead.status]}
                      status={lead.status}
                    />
                  </td>
                  <td className={BODY_CELL}>{copy.leads.nextSteps[lead.status]}</td>
                  <td className={BODY_CELL}>
                    <ClientAreaReferralDetailAction
                      hint={copy.comingSoon}
                      label={copy.detail}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
