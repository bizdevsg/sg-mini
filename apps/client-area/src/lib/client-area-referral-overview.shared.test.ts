import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_REFERRAL_FILTERS,
  DUMMY_REFERRAL_LEADS,
  countReferralLeadsByStatus,
  fillReferralTemplate,
  filterReferralClients,
  filterReferralLeads,
  formatReferralDateTime,
  getDummyReferralClients,
  getReferralOverviewCopy,
  paginateReferralItems,
  type ReferralClient,
  type ReferralLead,
} from "./client-area-referral-overview.shared";

function client(id: string, name: string, registeredAt: string): ReferralClient {
  return {
    email: `${id}••••@mail.test`,
    id,
    lastTransactionAt: registeredAt,
    name,
    phone: "+62 81•• •••• 0000",
    registeredAt,
    totalAccounts: 1,
    totalLotSide: 1,
    isValidated: false,
    transactions: [],
  };
}

function lead(
  id: string,
  name: string,
  status: ReferralLead["status"],
  registeredAt: string,
): ReferralLead {
  return {
    accountType: "live",
    email: `${id}••••@mail.test`,
    id,
    name,
    phone: "+62 81•• •••• 1111",
    registeredAt,
    status,
  };
}

describe("formatReferralDateTime", () => {
  it("formats in Asia/Jakarta like the design", () => {
    assert.equal(
      formatReferralDateTime("2026-10-07T18:31:00+07:00", "id"),
      "07 Okt 2026 · 18:31",
    );
    assert.equal(
      formatReferralDateTime("2026-04-07T21:51:00+07:00", "id"),
      "07 Apr 2026 · 21:51",
    );
    assert.equal(
      formatReferralDateTime("2026-10-07T18:31:00+07:00", "en"),
      "07 Oct 2026 · 18:31",
    );
  });

  it("converts UTC input to WIB and survives invalid dates", () => {
    assert.equal(
      formatReferralDateTime("2026-10-07T11:31:00Z", "id"),
      "07 Okt 2026 · 18:31",
    );
    assert.equal(formatReferralDateTime("not-a-date", "id"), "-");
  });
});

describe("filterReferralClients", () => {
  const clients = [
    client("a", "Ayu Lestari", "2026-01-10T10:00:00+07:00"),
    client("b", "Budi Santoso", "2026-03-10T10:00:00+07:00"),
  ];

  const ids = (rows: { id: string }[]) => rows.map((item) => item.id);

  it("sorts by registration date in both directions", () => {
    const oldest = { ...DEFAULT_REFERRAL_FILTERS, sort: "oldest" as const };

    assert.deepEqual(ids(filterReferralClients(clients, "")), ["b", "a"]);
    assert.deepEqual(ids(filterReferralClients(clients, "", oldest)), ["a", "b"]);
  });

  it("searches name, email and phone case-insensitively", () => {
    assert.deepEqual(ids(filterReferralClients(clients, "  BUDI ")), ["b"]);
    assert.deepEqual(ids(filterReferralClients(clients, "a••••@mail")), ["a"]);
    assert.equal(filterReferralClients(clients, "zzz").length, 0);
  });

  it("filters by validation and an inclusive WIB date range", () => {
    const valid = { ...DEFAULT_REFERRAL_FILTERS, validation: "valid" as const };
    const oneDay = {
      ...DEFAULT_REFERRAL_FILTERS,
      from: "2026-03-10",
      to: "2026-03-10",
    };

    assert.equal(filterReferralClients(clients, "", valid).length, 0);
    assert.deepEqual(ids(filterReferralClients(clients, "", oneDay)), ["b"]);
  });
});

describe("filterReferralLeads and counts", () => {
  const leads = [
    lead("a", "Ayu", "no_deposit", "2026-01-10T10:00:00+07:00"),
    lead("b", "Budi", "awaiting_kyc", "2026-02-10T10:00:00+07:00"),
    lead("c", "Citra", "no_deposit", "2026-03-10T10:00:00+07:00"),
  ];

  it("filters by status, account type and query", () => {
    const ids = (rows: { id: string }[]) => rows.map((item) => item.id);
    const demo = { ...DEFAULT_REFERRAL_FILTERS, accountType: "demo" as const };

    assert.deepEqual(ids(filterReferralLeads(leads, "", "no_deposit")), ["c", "a"]);
    assert.deepEqual(ids(filterReferralLeads(leads, "ayu", "all")), ["a"]);
    assert.equal(filterReferralLeads(leads, "ayu", "awaiting_kyc").length, 0);
    assert.equal(filterReferralLeads(leads, "", "all", demo).length, 0);
  });

  it("counts every status, including zeros", () => {
    assert.deepEqual(countReferralLeadsByStatus(leads), {
      awaiting_kyc: 1,
      incomplete: 0,
      no_deposit: 2,
    });
  });
});

describe("paginateReferralItems", () => {
  const items = Array.from({ length: 25 }, (_, index) => index + 1);

  it("slices pages and reports the page count", () => {
    const third = paginateReferralItems(items, 3, 10);

    assert.deepEqual(third.items, [21, 22, 23, 24, 25]);
    assert.equal(third.pageCount, 3);
    assert.equal(third.total, 25);
  });

  it("clamps out-of-range and invalid pages", () => {
    assert.equal(paginateReferralItems(items, 0, 10).page, 1);
    assert.equal(paginateReferralItems(items, 99, 10).page, 3);
    assert.equal(paginateReferralItems(items, Number.NaN, 10).page, 1);
  });

  it("handles an empty list", () => {
    const empty = paginateReferralItems([], 1, 10);

    assert.equal(empty.pageCount, 1);
    assert.equal(empty.total, 0);
    assert.deepEqual(empty.items, []);
  });
});

describe("copy and dummy data", () => {
  it("fills placeholders and leaves unknown ones alone", () => {
    assert.equal(
      fillReferralTemplate("Menampilkan {count} dari {total} klien", {
        count: 1,
        total: 1,
      }),
      "Menampilkan 1 dari 1 klien",
    );
    assert.equal(fillReferralTemplate("{missing}", {}), "{missing}");
  });

  it("matches the design", () => {
    assert.equal(getDummyReferralClients(new Date()).length, 5);
    assert.equal(getDummyReferralClients(new Date())[0].name, "Kresno N. P.");
    assert.equal(DUMMY_REFERRAL_LEADS.length, 1);
    assert.equal(DUMMY_REFERRAL_LEADS[0].status, "no_deposit");
    assert.equal(getReferralOverviewCopy("id").title, "Ringkasan Referral");
    assert.equal(getReferralOverviewCopy("id").sampleBadge, "Data contoh");
  });

  it("never exposes a full email or phone in the dummy rows", () => {
    for (const row of [...getDummyReferralClients(new Date()), ...DUMMY_REFERRAL_LEADS]) {
      assert.match(row.email, /••••/);
      assert.match(row.phone, /••/);
    }
  });
});
