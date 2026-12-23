import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DUMMY_REFERRAL_DASHBOARD,
  REFERRAL_DASHBOARD_DAY_COUNT,
  formatReferralBalance,
  formatReferralLot,
  getChartTicks,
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

describe("dummy data and copy", () => {
  it("matches the design and is flagged as sample data", () => {
    assert.equal(DUMMY_REFERRAL_DASHBOARD.isSample, true);
    assert.equal(DUMMY_REFERRAL_DASHBOARD.balance, 36855);
    assert.equal(DUMMY_REFERRAL_DASHBOARD.totalLotSide, 0.9);
    assert.equal(DUMMY_REFERRAL_DASHBOARD.totalClients, 1);
    assert.equal(DUMMY_REFERRAL_DASHBOARD.totalLeads, 1);
    assert.equal(
      DUMMY_REFERRAL_DASHBOARD.weekly.length,
      REFERRAL_DASHBOARD_DAY_COUNT,
    );
  });

  it("has seven weekday labels in both locales", () => {
    assert.equal(getReferralDashboardCopy("id").days.length, 7);
    assert.equal(getReferralDashboardCopy("en").days.length, 7);
    assert.equal(getReferralDashboardCopy("id").sampleBadge, "Data contoh");
  });
});
