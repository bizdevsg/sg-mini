import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  REFERRAL_DASHBOARD_DAY_COUNT,
  buildReferralDashboard,
  formatReferralBalance,
  formatReferralLot,
  getChartTicks,
  getDummyReferralDashboard,
  getReferralDashboardCopy,
  normalizeReferralWeek,
} from "./client-area-referral-dashboard.shared";

describe("getChartTicks", () => {
  it("empty lot chart runs 0.0 to 1.0 in steps of 0.1", () => {
    const ticks = getChartTicks(0, { minTop: 1 });

    assert.equal(ticks.length, 11);
    assert.equal(ticks[0], 0);
    assert.equal(ticks[1], 0.1);
    assert.equal(ticks[10], 1);
  });

  it("empty client chart is just 0 and 1", () => {
    assert.deepEqual(
      getChartTicks(0, { integerOnly: true, minTop: 1 }),
      [0, 1],
    );
  });

  it("keeps whole numbers for client counts and caps the number of gaps", () => {
    assert.deepEqual(
      getChartTicks(7, { integerOnly: true, minTop: 1 }),
      [0, 1, 2, 3, 4, 5, 6, 7],
    );
    assert.deepEqual(
      getChartTicks(23, { integerOnly: true, minTop: 1 }),
      [0, 5, 10, 15, 20, 25],
    );
  });

  it("covers the largest value with a nice top", () => {
    const ticks = getChartTicks(25.3, { minTop: 1 });

    assert.equal(ticks[ticks.length - 1], 30);
    assert.ok(ticks.length - 1 <= 10);
  });

  it("ignores invalid maxima", () => {
    assert.deepEqual(
      getChartTicks(Number.NaN, { integerOnly: true, minTop: 1 }),
      [0, 1],
    );
    assert.deepEqual(
      getChartTicks(-5, { integerOnly: true, minTop: 1 }),
      [0, 1],
    );
  });
});

describe("formatting", () => {
  it("formats the balance and lot like the design", () => {
    assert.equal(formatReferralBalance(36855), "IDR 36.855");
    assert.equal(formatReferralBalance(Number.NaN), "IDR 0");
    assert.equal(formatReferralLot(0.9), "0.9");
    assert.equal(formatReferralLot(0, 2), "0.00");
    assert.equal(formatReferralLot(Number.POSITIVE_INFINITY), "0.0");
  });
});

describe("normalizeReferralWeek", () => {
  it("always returns seven clean days", () => {
    const week = normalizeReferralWeek([
      { activeClients: 2, lotSide: 1.5 },
      { activeClients: -1, lotSide: Number.NaN },
    ]);

    assert.equal(week.length, REFERRAL_DASHBOARD_DAY_COUNT);
    assert.deepEqual(week[0], { activeClients: 2, lotSide: 1.5 });
    assert.deepEqual(week[1], { activeClients: 0, lotSide: 0 });
    assert.deepEqual(week[6], { activeClients: 0, lotSide: 0 });
  });
});

describe("buildReferralDashboard", () => {
  const client = (id: string, isValidated: boolean, at: string[]) => ({
    email: "a••••@example.com",
    id,
    isValidated,
    lastTransactionAt: at[0],
    name: id,
    phone: "+62 8••",
    registeredAt: at[0],
    totalAccounts: 1,
    totalLotSide: at.length,
    transactions: at.map((time) => ({ at: time, lotSide: 1 })),
  });

  it("derives cards and this week's chart from the clients (Jakarta week)", () => {
    const data = buildReferralDashboard({
      balance: 0,
      clients: [
        // Monday 00:30 WIB (still Sunday in UTC), twice on the same day.
        client("a", true, [
          "2026-12-28T00:30:00+07:00",
          "2026-12-28T09:00:00+07:00",
        ]),
        // Sunday of the previous week, then Wednesday of this week.
        client("b", false, [
          "2026-12-27T23:59:00+07:00",
          "2026-12-30T10:00:00+07:00",
        ]),
      ],
      isSample: true,
      leads: [],
      now: new Date("2026-12-31T12:00:00+07:00"),
    });

    assert.equal(data.totalClients, 2);
    assert.equal(data.totalLeads, 0);
    assert.equal(data.totalLotSide, 4);
    assert.equal(data.activeClients, 2);
    assert.equal(data.validActiveClients, 1);
    assert.deepEqual(data.weekly[0], { activeClients: 1, lotSide: 2 });
    assert.deepEqual(data.weekly[2], { activeClients: 1, lotSide: 1 });
    assert.deepEqual(data.weekly[6], { activeClients: 0, lotSide: 0 });
  });
});

describe("dummy data and copy", () => {
  it("fills every day of the current week and is flagged as sample data", () => {
    // A Monday: the later days of the week are filled too.
    const data = getDummyReferralDashboard(
      new Date("2026-12-28T00:10:00+07:00"),
    );

    assert.equal(data.isSample, true);
    assert.equal(data.balance, 36855);
    assert.equal(formatReferralLot(data.totalLotSide), "7.0");
    assert.equal(data.totalClients, 5);
    assert.equal(data.totalLeads, 1);
    assert.equal(data.activeClients, 5);
    assert.equal(data.validActiveClients, 3);
    assert.deepEqual(
      data.weekly.map((day) => day.activeClients),
      [2, 3, 2, 3, 4, 1, 1],
    );
    assert.deepEqual(
      data.weekly.map((day) => formatReferralLot(day.lotSide)),
      ["1.0", "1.0", "0.8", "1.6", "2.3", "0.1", "0.2"],
    );
  });

  it("has seven weekday labels in both locales", () => {
    assert.equal(getReferralDashboardCopy("id").days.length, 7);
    assert.equal(getReferralDashboardCopy("en").days.length, 7);
    assert.equal(getReferralDashboardCopy("id").sampleBadge, "Data contoh");
  });
});
