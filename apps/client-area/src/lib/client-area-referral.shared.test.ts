import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  REFERRAL_MAX_NPWP_BYTES,
  detectReferralImageType,
  isNoBankAccountMessage,
  maskBankAccountNumber,
  parseReferralBankAccounts,
  referralUplineRequestSchema,
  resolveReferralBankIcon,
  selectReferralBankForRequest,
  validateReferralNpwpFile,
} from "./client-area-referral.shared";

const JPEG_BYTES = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const PNG_BYTES = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00,
]);

describe("detectReferralImageType", () => {
  it("recognises JPEG and PNG from their magic bytes", () => {
    assert.deepEqual(detectReferralImageType(JPEG_BYTES), {
      mime: "image/jpeg",
      extension: "jpg",
    });
    assert.deepEqual(detectReferralImageType(PNG_BYTES), {
      mime: "image/png",
      extension: "png",
    });
  });

  it("rejects a text file that was only renamed to .jpg", () => {
    const text = new TextEncoder().encode("this is not an image, just text");

    assert.equal(detectReferralImageType(text), null);
  });

  it("rejects other image formats, truncated headers and empty input", () => {
    const gif = new TextEncoder().encode("GIF89a......");

    assert.equal(detectReferralImageType(gif), null);
    assert.equal(detectReferralImageType(Uint8Array.from([0xff, 0xd8])), null);
    assert.equal(detectReferralImageType(Uint8Array.from([0x89, 0x50])), null);
    assert.equal(detectReferralImageType(new Uint8Array()), null);
  });
});

describe("validateReferralNpwpFile", () => {
  it("accepts a JPEG or PNG within the size limit", () => {
    assert.equal(validateReferralNpwpFile({ size: 1024, type: "image/jpeg" }), null);
    assert.equal(
      validateReferralNpwpFile({ size: REFERRAL_MAX_NPWP_BYTES, type: "image/png" }),
      null,
    );
  });

  it("rejects other types, empty files and files over 5 MB", () => {
    assert.equal(
      validateReferralNpwpFile({ size: 1024, type: "application/pdf" }),
      "invalid_file",
    );
    assert.equal(validateReferralNpwpFile({ size: 0, type: "image/png" }), "invalid_file");
    assert.equal(
      validateReferralNpwpFile({
        size: REFERRAL_MAX_NPWP_BYTES + 1,
        type: "image/jpeg",
      }),
      "file_too_large",
    );
  });
});

describe("maskBankAccountNumber", () => {
  it("keeps only the last four digits", () => {
    const masked = maskBankAccountNumber("1234567890");

    assert.equal(masked, "•••• 7890");
    assert.equal(masked.includes("123456"), false);
  });

  it("ignores separators and never reveals short numbers", () => {
    assert.equal(maskBankAccountNumber("1234-5678-9012"), "•••• 9012");
    assert.equal(maskBankAccountNumber("123"), "••••");
    assert.equal(maskBankAccountNumber(""), "••••");
  });
});

describe("parseReferralBankAccounts", () => {
  const upstream = {
    id: 7,
    bank_account: "1234567890",
    acc_name: "Budi Santoso",
    acc_email: "budi@example.com",
    account_currency: "IDR",
    branch: "Jakarta",
    bank_code: "014",
    bank_name: "Bank BCA",
    bank_logo_url: "https://cdn.example.com/bca.png",
  };

  it("returns masked data and drops the full number, e-mail and logo URL", () => {
    const result = parseReferralBankAccounts([upstream]);

    assert.ok(result);
    assert.deepEqual(result[0], {
      id: "7",
      maskedNumber: "•••• 7890",
      ownerName: "Budi Santoso",
      currency: "IDR",
      bankName: "Bank BCA",
      bankCode: "014",
      branch: "Jakarta",
    });

    const serialized = JSON.stringify(result);

    assert.equal(serialized.includes("1234567890"), false);
    assert.equal(serialized.includes("budi@example.com"), false);
    assert.equal(serialized.includes("cdn.example.com"), false);
  });

  it("returns null when the payload does not match the contract", () => {
    assert.equal(parseReferralBankAccounts({ not: "a list" }), null);
    assert.equal(parseReferralBankAccounts([{ id: 1 }]), null);
  });
});

describe("selectReferralBankForRequest", () => {
  const rows = [
    { id: 64, bank_id: "009", bank_code: "BBNI", bank_account: "321162151" },
    { id: 193, bank_id: "014", bank_code: "BBCA", bank_account: "3211909090" },
  ];

  it("returns the bank id and full number of the row with the given id", () => {
    assert.deepEqual(selectReferralBankForRequest(rows, "193"), {
      bankId: "014",
      bankAccount: "3211909090",
    });
    assert.deepEqual(selectReferralBankForRequest(rows, " 64 "), {
      bankId: "009",
      bankAccount: "321162151",
    });
  });

  it("returns null for an id that is not in the customer's own list", () => {
    assert.equal(selectReferralBankForRequest(rows, "999"), null);
    assert.equal(selectReferralBankForRequest(rows, ""), null);
  });

  it("returns null when the data does not match the contract or fields are empty", () => {
    assert.equal(selectReferralBankForRequest({ not: "a list" }, "64"), null);
    assert.equal(selectReferralBankForRequest([{ id: 1 }], "1"), null);
    assert.equal(
      selectReferralBankForRequest(
        [{ id: 5, bank_id: "", bank_account: "123" }],
        "5",
      ),
      null,
    );
  });
});

describe("isNoBankAccountMessage", () => {
  it("matches only the documented empty-result message", () => {
    assert.equal(isNoBankAccountMessage("Data rekening tidak ditemukan."), true);
    assert.equal(isNoBankAccountMessage("Account not found"), false);
  });
});

describe("resolveReferralBankIcon", () => {
  it("finds the local logo by bank code or by name, and falls back to null", () => {
    assert.match(resolveReferralBankIcon("014", "") ?? "", /bca/i);
    assert.match(resolveReferralBankIcon("BBCA", "") ?? "", /bca/i);
    assert.match(resolveReferralBankIcon("", "Bank Mandiri") ?? "", /Mandiri/);
    assert.equal(resolveReferralBankIcon("999", "Bank Tidak Dikenal"), null);
  });
});

describe("referralUplineRequestSchema", () => {
  it("trims the values and rejects empty or oversized ones", () => {
    const ok = referralUplineRequestSchema.safeParse({
      account: "  XAAA0000001 ",
      referralAccount: " XBBB0000002 ",
    });

    assert.equal(ok.success, true);
    assert.deepEqual(ok.success && ok.data, {
      account: "XAAA0000001",
      referralAccount: "XBBB0000002",
    });
    assert.equal(
      referralUplineRequestSchema.safeParse({ account: "X", referralAccount: "   " })
        .success,
      false,
    );
    assert.equal(
      referralUplineRequestSchema.safeParse({
        account: "X",
        referralAccount: "9".repeat(101),
      }).success,
      false,
    );
  });
});
