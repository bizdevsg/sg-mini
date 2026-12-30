import { ClientAreaReferralDetailAction } from "@/components/atoms/ClientAreaReferralDetailAction";
import { formatReferralLot } from "@/lib/client-area-referral-dashboard.shared";
import {
  formatReferralDateTime,
  type ReferralClient,
  type ReferralOverviewCopy,
} from "@/lib/client-area-referral-overview.shared";
import type { AppLocale } from "@/locales";

type ClientAreaReferralClientsTableProps = {
  clients: ReferralClient[];
  copy: ReferralOverviewCopy;
  emptyMessage: string;
  locale: AppLocale;
};

const HEAD_CELL = "px-5 py-4 font-semibold first:rounded-l-xl last:rounded-r-xl";
const BODY_CELL = "px-5 py-6 align-middle";

export function ClientAreaReferralClientsTable({
  clients,
  copy,
  emptyMessage,
  locale,
}: ClientAreaReferralClientsTableProps) {
  if (clients.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-zinc-400">{emptyMessage}</p>
    );
  }

  const columns = copy.clients.columns;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[56rem] text-left text-sm text-zinc-100">
        <thead className="bg-zinc-800/80">
          <tr>
            <th className={HEAD_CELL} scope="col">{columns.name}</th>
            <th className={HEAD_CELL} scope="col">{columns.contact}</th>
            <th className={HEAD_CELL} scope="col">{columns.accounts}</th>
            <th className={HEAD_CELL} scope="col">{columns.lot}</th>
            <th className={HEAD_CELL} scope="col">{columns.lastTransaction}</th>
            <th className={HEAD_CELL} scope="col">{columns.registered}</th>
            <th className={HEAD_CELL} scope="col">{columns.action}</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr className="border-b border-white/5 last:border-b-0" key={client.id}>
              <td className={`${BODY_CELL} font-semibold text-white`}>
                {client.name}
              </td>
              <td className={BODY_CELL}>
                <p>{client.email}</p>
                <p className="text-zinc-400">{client.phone}</p>
              </td>
              <td className={BODY_CELL}>{client.totalAccounts}</td>
              <td className={BODY_CELL}>{formatReferralLot(client.totalLotSide)}</td>
              <td className={`${BODY_CELL} whitespace-nowrap`}>
                {formatReferralDateTime(client.lastTransactionAt, locale)}
              </td>
              <td className={`${BODY_CELL} whitespace-nowrap`}>
                {formatReferralDateTime(client.registeredAt, locale)}
              </td>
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
  );
}
