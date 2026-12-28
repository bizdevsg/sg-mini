import {
  DUMMY_REFERRAL_LEADS,
  getDummyReferralClients,
  getJakartaWeekPosition,
  type ReferralClient,
  type ReferralLead,
} from "./client-area-referral-overview.shared";
import type { AppLocale } from "@/locales";

/**
 * Referral ("Solid Circle") dashboard.
 *
 * The v1/ca contract has no endpoint that returns referral statistics yet, so
 * the page builds them from the same dummy clients and leads that the
 * "Klien & Leads" page lists. Replace the data source (not the component) once
 * the backend exposes it. Copy lives here, next to the data,
 * until the dashboard is wired to real data and moved into the locale files.
 */

export type ReferralDashboardDay = {
  activeClients: number;
  lotSide: number;
};

export type ReferralDashboardData = {
  /** Unique clients who traded this week. */
  activeClients: number;
  /** Referral balance in IDR. */
  balance: number;
  totalClients: number;
  totalLeads: number;
  totalLotSide: number;
  /** Active clients this week that passed validation. */
  validActiveClients: number;
  /** Monday to Sunday. */
  weekly: ReferralDashboardDay[];
  isSample: boolean;
};

export const REFERRAL_DASHBOARD_DAY_COUNT = 7;

const DUMMY_REFERRAL_BALANCE = 36855;
export function buildReferralDashboard({
  balance,
  clients,
  isSample,
  leads,
  now,
}: {
  balance: number;
  clients: ReferralClient[];
  isSample: boolean;
  leads: ReferralLead[];
  now: Date;
}): ReferralDashboardData {
  const currentWeek = getJakartaWeekPosition(now.getTime()).week;
  const days = Array.from({ length: REFERRAL_DASHBOARD_DAY_COUNT }, () => ({
    clientIds: new Set<string>(),
    lotSide: 0,
  }));
  const validActiveClientIds = new Set<string>();

  for (const client of clients) {
    for (const transaction of client.transactions) {
      const time = Date.parse(transaction.at);

      if (Number.isNaN(time)) continue;

      const { dayIndex, week } = getJakartaWeekPosition(time);

      if (week !== currentWeek) continue;

      days[dayIndex].clientIds.add(client.id);
      days[dayIndex].lotSide += transaction.lotSide;

      if (client.isValidated) validActiveClientIds.add(client.id);
    }
  }

  return {
    activeClients: new Set(days.flatMap(({ clientIds }) => [...clientIds])).size,
    balance,
    isSample,
    totalClients: clients.length,
    totalLeads: leads.length,
    totalLotSide: clients.reduce((sum, client) => sum + client.totalLotSide, 0),
    validActiveClients: validActiveClientIds.size,
    weekly: days.map(({ clientIds, lotSide }) => ({
      activeClients: clientIds.size,
      lotSide,
    })),
  };
}

export function getDummyReferralDashboard(now: Date) {
  return buildReferralDashboard({
    balance: DUMMY_REFERRAL_BALANCE,
    clients: getDummyReferralClients(now),
    isSample: true,
    leads: DUMMY_REFERRAL_LEADS,
    now,
  });
}

export type ReferralDashboardCopy = {
  activeClients: {
    empty: string;
    subtitle: string;
    title: string;
    total: string;
    valid: string;
  };
  back: string;
  balance: { hint: string; label: string };
  clientsLeadsLabel: string;
  days: string[];
  description: string;
  howItWorks: string;
  lotContribution: {
    subtitle: string;
    thisWeek: string;
    title: string;
  };
  period: string;
  sampleBadge: string;
  summaryTitle: string;
  title: string;
  totalClients: { hint: string; label: string };
  totalLeads: { hint: string; label: string };
  totalLotSide: { hint: string; label: string };
};

const COPY: Record<AppLocale, ReferralDashboardCopy> = {
  id: {
    activeClients: {
      empty: "Belum ada klien aktif minggu ini",
      subtitle: "Statistik klien aktif per hari.",
      title: "Total Klien Aktif",
      total: "Total klien aktif",
      valid: "Klien aktif valid",
    },
    back: "Kembali ke Program Referral",
    balance: { hint: "Saldo referral", label: "Saldo" },
    clientsLeadsLabel: "Lihat Klien & Leads",
    days: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
    description:
      "Ringkasan performa referral Solid Circle: saldo, lot side, klien, dan leads.",
    howItWorks: "Cara kerja",
    lotContribution: {
      subtitle: "Jumlah lot side yang ditransaksikan oleh klien.",
      thisWeek: "Lot side minggu ini",
      title: "Kontribusi Lot",
    },
    period: "Minggu ini",
    sampleBadge: "Data contoh",
    summaryTitle: "Ringkasan referral",
    title: "Dashboard Solid Circle",
    totalClients: { hint: "Klien terdaftar", label: "Total Klien" },
    totalLeads: { hint: "Prospek terdaftar", label: "Total Leads" },
    totalLotSide: { hint: "Akumulasi lot side", label: "Total Lot Side" },
  },
  en: {
    activeClients: {
      empty: "No active clients this week",
      subtitle: "Active client statistics per day.",
      title: "Total Active Clients",
      total: "Total active clients",
      valid: "Valid active clients",
    },
    back: "Back to the Referral Program",
    balance: { hint: "Referral balance", label: "Balance" },
    clientsLeadsLabel: "View Clients & Leads",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    description:
      "Solid Circle referral performance: balance, lot side, clients and leads.",
    howItWorks: "How it works",
    lotContribution: {
      subtitle: "Lot side traded by your clients.",
      thisWeek: "Lot side this week",
      title: "Lot Contribution",
    },
    period: "This week",
    sampleBadge: "Sample data",
    summaryTitle: "Referral summary",
    title: "Solid Circle Dashboard",
    totalClients: { hint: "Registered clients", label: "Total Clients" },
    totalLeads: { hint: "Registered prospects", label: "Total Leads" },
    totalLotSide: { hint: "Accumulated lot side", label: "Total Lot Side" },
  },
};

export function getReferralDashboardCopy(locale: AppLocale) {
  return COPY[locale] ?? COPY.id;
}

export function formatReferralBalance(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;
  // id-ID groups thousands with a dot ("IDR 36.855") in both UI locales.
  return `IDR ${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(safeValue)}`;
}

export function formatReferralLot(value: number, fractionDigits = 1) {
  const safeValue = Number.isFinite(value) ? value : 0;
  return safeValue.toFixed(fractionDigits);
}

const STEP_BASES = [0.1, 0.2, 0.5, 1, 2, 5];

/**
 * Axis ticks from 0 up to a "nice" top that covers `maxValue` (never below
 * `minTop`), using at most `maxIntervals` gaps. `integerOnly` keeps whole-number
 * steps (client counts).
 */
export function getChartTicks(
  maxValue: number,
  options: { integerOnly?: boolean; maxIntervals?: number; minTop: number },
): number[] {
  const maxIntervals = options.maxIntervals ?? 10;
  const safeMax = Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 0;
  const target = Math.max(options.minTop, safeMax);

  for (let scale = 1; scale <= 1e9; scale *= 10) {
    for (const base of STEP_BASES) {
      const step = Math.round(base * scale * 1e6) / 1e6;

      if (options.integerOnly && !Number.isInteger(step)) continue;

      const intervals = Math.ceil(target / step - 1e-9);

      if (intervals <= maxIntervals) {
        return Array.from(
          { length: intervals + 1 },
          (_, index) => Math.round(index * step * 1e6) / 1e6,
        );
      }
    }
  }

  return [0, target];
}

export function normalizeReferralWeek(
  weekly: ReferralDashboardDay[],
): ReferralDashboardDay[] {
  return Array.from({ length: REFERRAL_DASHBOARD_DAY_COUNT }, (_, index) => {
    const day = weekly[index];

    return {
      activeClients:
        day && Number.isFinite(day.activeClients) && day.activeClients > 0
          ? day.activeClients
          : 0,
      lotSide:
        day && Number.isFinite(day.lotSide) && day.lotSide > 0
          ? day.lotSide
          : 0,
    };
  });
}
