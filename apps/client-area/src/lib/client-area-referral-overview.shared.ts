import type { AppLocale } from "@/locales";

/**
 * Referral overview ("Ringkasan Referral"): the clients and leads lists.
 *
 * No v1/ca endpoint returns referral clients/leads yet, so the page renders
 * getDummyReferralClients / DUMMY_REFERRAL_LEADS. Contact details must already
 * be masked at the source (the server, never the browser) when real data
 * replaces the dummy rows.
 */

export type ReferralTransaction = {
  /** ISO 8601. */
  at: string;
  lotSide: number;
};

export type ReferralClient = {
  email: string;
  id: string;
  /** Passed validation: counts as a "valid" active client on the dashboard. */
  isValidated: boolean;
  /** ISO 8601, shown in Asia/Jakarta. */
  lastTransactionAt: string;
  name: string;
  phone: string;
  registeredAt: string;
  totalAccounts: number;
  totalLotSide: number;
  transactions: ReferralTransaction[];
};

export type ReferralLeadStatus = "no_deposit" | "awaiting_kyc" | "incomplete";
export type ReferralLeadStatusFilter = ReferralLeadStatus | "all";

export type ReferralLead = {
  accountType: "live" | "demo";
  email: string;
  id: string;
  name: string;
  phone: string;
  registeredAt: string;
  status: ReferralLeadStatus;
};

export const REFERRAL_LEAD_STATUSES: ReferralLeadStatus[] = [
  "no_deposit",
  "awaiting_kyc",
  "incomplete",
];

export const REFERRAL_OVERVIEW_PAGE_SIZE = 10;

/** Derives the per-client totals from the transactions, so they cannot drift. */
function withTransactionTotals(
  client: Omit<ReferralClient, "lastTransactionAt" | "totalLotSide">,
): ReferralClient {
  const latest = Math.max(
    ...client.transactions.map(({ at }) => Date.parse(at)),
  );

  return {
    ...client,
    lastTransactionAt: Number.isFinite(latest)
      ? new Date(latest).toISOString()
      : "",
    totalLotSide: client.transactions.reduce(
      (sum, { lotSide }) => sum + lotSide,
      0,
    ),
  };
}

const DAY_MS = 86_400_000;
/** Asia/Jakarta is UTC+7 all year (no daylight saving). */
const JAKARTA_OFFSET_MS = 7 * 3_600_000;

/** Monday-based week number and weekday (0 = Monday) in Asia/Jakarta. */
export function getJakartaWeekPosition(time: number) {
  // 1970-01-01 was a Thursday, three days after that week's Monday.
  const day = Math.floor((time + JAKARTA_OFFSET_MS) / DAY_MS) + 3;

  return { dayIndex: day % 7, week: Math.floor(day / 7) };
}

/** [weekday (0 = Monday), lot side] pairs, placed in the current week. */
type SampleTrade = [number, number];

const SAMPLE_CLIENTS: {
  email: string;
  isValidated: boolean;
  name: string;
  phone: string;
  registeredAt: string;
  totalAccounts: number;
  trades: SampleTrade[];
}[] = [
  {
    email: "kres••••@gmail.com",
    isValidated: true,
    name: "Kresno N. P.",
    phone: "+62 89•• •••• 1663",
    registeredAt: "2026-04-07T21:51:00+07:00",
    totalAccounts: 1,
    trades: [[0, 0.9], [1, 0.5], [3, 0.7], [4, 0.4]],
  },
  {
    email: "sari••••@gmail.com",
    isValidated: true,
    name: "Sari W.",
    phone: "+62 812 •••• 7021",
    registeredAt: "2026-05-18T09:05:00+07:00",
    totalAccounts: 2,
    trades: [[1, 0.3], [2, 0.6], [4, 1]],
  },
  {
    email: "budi••••@yahoo.com",
    isValidated: true,
    name: "Budi S.",
    phone: "+62 857 •••• 3390",
    registeredAt: "2026-07-02T14:40:00+07:00",
    totalAccounts: 1,
    trades: [[2, 0.2], [3, 0.4], [5, 0.1]],
  },
  {
    email: "dewi••••@gmail.com",
    isValidated: false,
    name: "Dewi A.",
    phone: "+62 821 •••• 5548",
    registeredAt: "2026-09-21T11:12:00+07:00",
    totalAccounts: 1,
    trades: [[1, 0.2], [3, 0.5], [4, 0.3]],
  },
  {
    email: "agus••••@gmail.com",
    isValidated: false,
    name: "Agus P.",
    phone: "+62 878 •••• 9014",
    registeredAt: "2026-11-10T16:25:00+07:00",
    totalAccounts: 1,
    trades: [[0, 0.1], [4, 0.6], [6, 0.2]],
  },
];

/**
 * Sample clients whose trades fill all seven days of the week containing `now`
 * (including days still to come), so the charts always have something to show.
 */
export function getDummyReferralClients(now: Date): ReferralClient[] {
  const { week } = getJakartaWeekPosition(now.getTime());
  const monday = (week * 7 - 3) * DAY_MS - JAKARTA_OFFSET_MS;
  const tradeHour = 10 * 3_600_000;

  return SAMPLE_CLIENTS.map(({ trades, ...client }, index) =>
    withTransactionTotals({
      ...client,
      id: `sample-client-${index + 1}`,
      transactions: trades.map(([day, lotSide]) => ({
        at: new Date(monday + day * DAY_MS + tradeHour).toISOString(),
        lotSide,
      })),
    }),
  );
}

export const DUMMY_REFERRAL_LEADS: ReferralLead[] = [
  {
    accountType: "live",
    email: "pin••••@gmail.com",
    id: "sample-lead-1",
    name: "Pindofirnandito K.",
    phone: "+62 895 •••• 4882",
    registeredAt: "2026-04-29T12:21:00+07:00",
    status: "no_deposit",
  },
];

export type ReferralOverviewCopy = {
  back: string;
  breadcrumbCurrent: string;
  breadcrumbRoot: string;
  clients: {
    columns: {
      accounts: string;
      action: string;
      contact: string;
      lastTransaction: string;
      lot: string;
      name: string;
      registered: string;
    };
    empty: string;
    showing: string;
    stats: {
      accounts: { hint: string; label: string };
      lot: { hint: string; label: string };
      total: { hint: string; label: string };
    };
    subtitle: string;
    title: string;
  };
  comingSoon: string;
  description: string;
  detail: string;
  leads: {
    accountDemo: string;
    accountLive: string;
    columns: {
      action: string;
      contact: string;
      name: string;
      nextStep: string;
      registered: string;
      status: string;
    };
    empty: string;
    filterLabel: string;
    filters: Record<ReferralLeadStatusFilter, string>;
    nextSteps: Record<ReferralLeadStatus, string>;
    showing: string;
    stats: {
      incomplete: { hint: string; label: string };
      awaitingKyc: { hint: string; label: string };
      noDeposit: { hint: string; label: string };
      total: { hint: string; label: string };
    };
    statusLabels: Record<ReferralLeadStatus, string>;
    subtitle: string;
    title: string;
  };
  noResults: string;
  pagination: { next: string; page: string; previous: string };
  privacy: { description: string; title: string };
  sampleBadge: string;
  searchLabel: string;
  searchPlaceholder: string;
  sort: { newest: string; oldest: string; toggle: string };
  subtitle: string;
  tabs: { clients: string; leads: string };
  title: string;
};

const COPY: Record<AppLocale, ReferralOverviewCopy> = {
  id: {
    back: "Kembali ke Dashboard Solid Circle",
    breadcrumbCurrent: "Ringkasan Referral",
    breadcrumbRoot: "Solid Circle",
    clients: {
      columns: {
        accounts: "Total akun",
        action: "Aksi",
        contact: "Email / No. HP",
        lastTransaction: "Transaksi terakhir",
        lot: "Total lot side",
        name: "Nama",
        registered: "Tanggal registrasi",
      },
      empty: "Belum ada klien dari referral Anda.",
      showing: "Menampilkan {count} dari {total} klien",
      stats: {
        accounts: { hint: "Akun milik klien referral", label: "Total Akun" },
        lot: { hint: "Akumulasi lot side", label: "Total Lot Side" },
        total: { hint: "Sudah melakukan deposit awal", label: "Total Klien" },
      },
      subtitle: "Klien yang sudah melakukan deposit awal.",
      title: "Daftar Klien",
    },
    comingSoon: "Segera hadir",
    description: "Pantau klien dan prospek dari referral Anda.",
    detail: "Detail",
    leads: {
      accountDemo: "Akun Demo",
      accountLive: "Akun Live",
      columns: {
        action: "Aksi",
        contact: "Email / No. HP",
        name: "Nama",
        nextStep: "Langkah berikutnya",
        registered: "Tanggal registrasi",
        status: "Status lead",
      },
      empty: "Belum ada leads dari referral Anda.",
      filterLabel: "Filter status lead",
      filters: {
        all: "Semua",
        awaiting_kyc: "Menunggu KYC",
        incomplete: "Data Belum Lengkap",
        no_deposit: "Belum Deposit",
      },
      nextSteps: {
        awaiting_kyc: "Bantu selesaikan verifikasi KYC",
        incomplete: "Minta lengkapi data pendaftaran",
        no_deposit: "Ingatkan deposit awal",
      },
      showing: "Menampilkan {count} dari {total} lead",
      stats: {
        awaitingKyc: { hint: "Verifikasi belum selesai", label: "Menunggu KYC" },
        incomplete: {
          hint: "Informasi pendaftaran kurang",
          label: "Data Belum Lengkap",
        },
        noDeposit: { hint: "Sudah daftar, belum deposit", label: "Belum Deposit" },
        total: { hint: "Prospek dari referral", label: "Total Leads" },
      },
      statusLabels: {
        awaiting_kyc: "Menunggu KYC",
        incomplete: "Data Belum Lengkap",
        no_deposit: "Belum Deposit",
      },
      subtitle: "Prospek yang belum menjadi klien.",
      title: "Daftar Leads",
    },
    noResults: "Tidak ada hasil yang cocok dengan pencarian Anda.",
    pagination: {
      next: "Halaman berikutnya",
      page: "Halaman {page}",
      previous: "Halaman sebelumnya",
    },
    privacy: {
      description:
        "Kontak disamarkan. Jangan menyalin atau membagikan data ini kepada pihak lain.",
      title: "Privasi nasabah",
    },
    sampleBadge: "Data contoh",
    searchLabel: "Cari",
    searchPlaceholder: "Cari nama, email, atau no. akun",
    sort: {
      newest: "Terbaru lebih dulu",
      oldest: "Terlama lebih dulu",
      toggle: "Tanggal registrasi",
    },
    subtitle: "Pantau klien dan prospek dari referral Anda.",
    tabs: { clients: "Klien", leads: "Leads" },
    title: "Ringkasan Referral",
  },
  en: {
    back: "Back to the Solid Circle Dashboard",
    breadcrumbCurrent: "Referral Summary",
    breadcrumbRoot: "Solid Circle",
    clients: {
      columns: {
        accounts: "Total accounts",
        action: "Action",
        contact: "Email / Phone",
        lastTransaction: "Last transaction",
        lot: "Total lot side",
        name: "Name",
        registered: "Registration date",
      },
      empty: "No clients from your referral yet.",
      showing: "Showing {count} of {total} clients",
      stats: {
        accounts: { hint: "Accounts owned by referred clients", label: "Total Accounts" },
        lot: { hint: "Accumulated lot side", label: "Total Lot Side" },
        total: { hint: "Made their first deposit", label: "Total Clients" },
      },
      subtitle: "Clients who made their first deposit.",
      title: "Client List",
    },
    comingSoon: "Coming soon",
    description: "Track the clients and prospects from your referral.",
    detail: "Details",
    leads: {
      accountDemo: "Demo account",
      accountLive: "Live account",
      columns: {
        action: "Action",
        contact: "Email / Phone",
        name: "Name",
        nextStep: "Next step",
        registered: "Registration date",
        status: "Lead status",
      },
      empty: "No leads from your referral yet.",
      filterLabel: "Filter lead status",
      filters: {
        all: "All",
        awaiting_kyc: "Awaiting KYC",
        incomplete: "Incomplete Data",
        no_deposit: "No Deposit",
      },
      nextSteps: {
        awaiting_kyc: "Help finish KYC verification",
        incomplete: "Ask them to complete registration",
        no_deposit: "Remind them to make a first deposit",
      },
      showing: "Showing {count} of {total} leads",
      stats: {
        awaitingKyc: { hint: "Verification not finished", label: "Awaiting KYC" },
        incomplete: {
          hint: "Registration details missing",
          label: "Incomplete Data",
        },
        noDeposit: { hint: "Registered, no deposit yet", label: "No Deposit" },
        total: { hint: "Prospects from your referral", label: "Total Leads" },
      },
      statusLabels: {
        awaiting_kyc: "Awaiting KYC",
        incomplete: "Incomplete Data",
        no_deposit: "No Deposit",
      },
      subtitle: "Prospects who have not become clients yet.",
      title: "Lead List",
    },
    noResults: "No results match your search.",
    pagination: {
      next: "Next page",
      page: "Page {page}",
      previous: "Previous page",
    },
    privacy: {
      description:
        "Contact details are masked. Do not copy or share this data with anyone else.",
      title: "Client privacy",
    },
    sampleBadge: "Sample data",
    searchLabel: "Search",
    searchPlaceholder: "Search name, email or account no.",
    sort: {
      newest: "Newest first",
      oldest: "Oldest first",
      toggle: "Registration date",
    },
    subtitle: "Track the clients and prospects from your referral.",
    tabs: { clients: "Clients", leads: "Leads" },
    title: "Referral Summary",
  },
};

export function getReferralOverviewCopy(locale: AppLocale) {
  return COPY[locale] ?? COPY.id;
}

export function fillReferralTemplate(
  template: string,
  values: Record<string, number | string>,
) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** "07 Okt 2026 · 18:31" in Asia/Jakarta; "-" when the date is invalid. */
export function formatReferralDateTime(iso: string, locale: AppLocale) {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "-";

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
      month: "short",
      timeZone: "Asia/Jakarta",
      year: "numeric",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );

  return `${parts.day} ${parts.month} ${parts.year} · ${parts.hour}:${parts.minute}`;
}

function normalizeQuery(query: string) {
  return query.trim().toLowerCase();
}

function matchesQuery(query: string, ...fields: string[]) {
  const normalized = normalizeQuery(query);

  return !normalized || fields.join(" ").toLowerCase().includes(normalized);
}

function byRegisteredAt<T extends { registeredAt: string }>(newestFirst: boolean) {
  return (left: T, right: T) => {
    const diff =
      new Date(left.registeredAt).getTime() -
      new Date(right.registeredAt).getTime();

    return newestFirst ? -diff : diff;
  };
}

export function filterReferralClients(
  clients: ReferralClient[],
  query: string,
  newestFirst: boolean,
) {
  return clients
    .filter((client) =>
      matchesQuery(query, client.name, client.email, client.phone),
    )
    .sort(byRegisteredAt(newestFirst));
}

export function filterReferralLeads(
  leads: ReferralLead[],
  query: string,
  status: ReferralLeadStatusFilter,
  newestFirst: boolean,
) {
  return leads
    .filter(
      (lead) =>
        (status === "all" || lead.status === status) &&
        matchesQuery(query, lead.name, lead.email, lead.phone),
    )
    .sort(byRegisteredAt(newestFirst));
}

export function countReferralLeadsByStatus(leads: ReferralLead[]) {
  const counts: Record<ReferralLeadStatus, number> = {
    awaiting_kyc: 0,
    incomplete: 0,
    no_deposit: 0,
  };

  for (const lead of leads) counts[lead.status] += 1;

  return counts;
}

export function paginateReferralItems<T>(
  items: T[],
  page: number,
  pageSize = REFERRAL_OVERVIEW_PAGE_SIZE,
) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(Math.trunc(page) || 1, 1), pageCount);
  const start = (safePage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    pageCount,
    total: items.length,
  };
}
