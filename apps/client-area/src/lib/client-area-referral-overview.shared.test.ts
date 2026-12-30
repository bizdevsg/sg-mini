import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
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

  it("sorts by registration date in both directions", () => {
    assert.deepEqual(
      filterReferralClients(clients, "", true).map((item) => item.id),
      ["b", "a"],
    );
    assert.deepEqual(
      filterReferralClients(clients, "", false).map((item) => item.id),
      ["a", "b"],
    );
  });

  it("searches name, email and phone case-insensitively", () => {
    assert.deepEqual(
      filterReferralClients(clients, "  BUDI ", true).map((item) => item.id),
      ["b"],
    );
    assert.deepEqual(
      filterReferralClients(clients, "a••••@mail", true).map((item) => item.id),
      ["a"],
    );
    assert.equal(filterReferralClients(clients, "zzz", true).length, 0);
  });
});

describe("filterReferralLeads and counts", () => {
  const leads = [
    lead("a", "Ayu", "no_deposit", "2026-01-10T10:00:00+07:00"),
    lead("b", "Budi", "awaiting_kyc", "2026-02-10T10:00:00+07:00"),
    lead("c", "Citra", "no_deposit", "2026-03-10T10:00:00+07:00"),
  ];

  it("filters by status and query", () => {
    assert.deepEqual(
      filterReferralLeads(leads, "", "no_deposit", true).map((item) => item.id),
      ["c", "a"],
    );
    assert.deepEqual(
      filterReferralLeads(leads, "ayu", "all", true).map((item) => item.id),
      ["a"],
    );
    assert.equal(filterReferralLeads(leads, "ayu", "awaiting_kyc", true).length, 0);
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
