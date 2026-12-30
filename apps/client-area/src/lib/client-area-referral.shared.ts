import { z } from "zod";

/**
 * Pure helpers shared by the referral BFF routes, the browser client and tests:
 * request schemas, NPWP image checks, bank-account masking and the internal
 * error codes. Nothing here touches the network or secrets.
 */

/** Largest NPWP photo accepted (the API limit is set server-side too). */
export const REFERRAL_MAX_NPWP_BYTES = 5 * 1024 * 1024;

/** Multipart boundary + part headers allowance when checking Content-Length. */
export const REFERRAL_UPLOAD_OVERHEAD_BYTES = 64 * 1024;

export const REFERRAL_NPWP_ACCEPT = "image/jpeg,image/png";

/**
 * Internal error codes. Raw upstream messages are never shown to the customer:
 * routes map every failure to one of these and the UI maps the code to locale text.
 */
export type ReferralErrorCode =
  | "invalid_input"
  | "invalid_file"
  | "file_too_large"
  | "account_forbidden"
  | "already_referred"
  | "referral_unavailable"
  | "request_conflict"
  | "bank_unavailable"
  | "rate_limited"
  | "timeout"
  | "unavailable";

/** The text field every API call uses to identify an account. */
export const referralAccountSchema = z.string().trim().min(1).max(100);

export const referralBankAccountsRequestSchema = z.object({
  account: referralAccountSchema,
});

export const referralUplineRequestSchema = z.object({
  account: referralAccountSchema,
  referralAccount: referralAccountSchema,
});

/**
 * Applying to share referral codes. The browser only names the bank row (`id`
 * from the masked list); the server looks up `bank_id` and the full number
 * itself, so the full account number never travels to the browser.
 */
export const referralRequestSchema = z.object({
  account: referralAccountSchema,
  bankAccountId: referralAccountSchema,
});

export type ReferralImageType = {
  mime: "image/jpeg" | "image/png";
  extension: "jpg" | "png";
};

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * Identifies JPEG/PNG from the first bytes. `File.type` and the file name come
 * from the browser and are trivially spoofed, so the server trusts only this.
 */
export function detectReferralImageType(
  bytes: Uint8Array,
): ReferralImageType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { mime: "image/jpeg", extension: "jpg" };
  }

  if (
    bytes.length >= PNG_SIGNATURE.length &&
    PNG_SIGNATURE.every((value, index) => bytes[index] === value)
  ) {
    return { mime: "image/png", extension: "png" };
  }

  return null;
}

/** Cheap browser-side pre-check; the server re-validates with magic bytes. */
export function validateReferralNpwpFile(file: {
  size: number;
  type: string;
}): "invalid_file" | "file_too_large" | null {
  if (file.type !== "image/jpeg" && file.type !== "image/png") {
    return "invalid_file";
  }

  if (file.size <= 0) {
    return "invalid_file";
  }

  if (file.size > REFERRAL_MAX_NPWP_BYTES) {
    return "file_too_large";
  }

  return null;
}

/** "•••• 1234": only the last four digits survive. */
export function maskBankAccountNumber(value: string): string {
  const digits = value.replace(/\D/g, "");

  return digits.length >= 4 ? `•••• ${digits.slice(-4)}` : "••••";
}

/** A bank account as the browser may see it — no full number, no e-mail. */
export type ReferralBankAccount = {
  id: string;
  maskedNumber: string;
  ownerName: string;
  currency: string;
  bankName: string;
  bankCode: string;
  branch: string;
};

const text = z.union([z.string(), z.number()]).transform((value) => String(value));
const optionalText = text.nullish().transform((value) => value?.trim() ?? "");

// Only the fields the UI needs are read; z.object strips everything else
// (notably `acc_email`), so unexpected personal data can never be forwarded.
const upstreamBankAccountSchema = z
  .object({
    id: text,
    bank_account: text,
    acc_name: optionalText,
    account_currency: optionalText,
    branch: optionalText,
    bank_code: optionalText,
    bank_name: optionalText,
  })
  .transform(
    (item): ReferralBankAccount => ({
      id: item.id,
      maskedNumber: maskBankAccountNumber(item.bank_account),
      ownerName: item.acc_name,
      currency: item.account_currency,
      bankName: item.bank_name,
      bankCode: item.bank_code,
      branch: item.branch,
    }),
  );

/** Null when the payload does not match the contract (never guess the shape). */
export function parseReferralBankAccounts(
  data: unknown,
): ReferralBankAccount[] | null {
  const parsed = z.array(upstreamBankAccountSchema).safeParse(data);

  return parsed.success ? parsed.data : null;
}

/**
 * SERVER ONLY. Finds one bank row by its `id` in the raw `get/rekening` data and
 * returns the two values `request/referral` needs, including the FULL account
 * number. Never send this result to the browser.
 */
export function selectReferralBankForRequest(
  data: unknown,
  id: string,
): { bankId: string; bankAccount: string } | null {
  const parsed = z
    .array(z.object({ id: text, bank_id: text, bank_account: text }))
    .safeParse(data);

  if (!parsed.success) {
    return null;
  }

  const row = parsed.data.find((item) => item.id === id.trim());

  if (!row || row.bank_id.trim() === "" || row.bank_account.trim() === "") {
    return null;
  }

  return { bankId: row.bank_id.trim(), bankAccount: row.bank_account.trim() };
}

const BANK_ICON_BASE = "/assets/icon-bank";

// Local logos only — `bank_logo_url` from the API is never loaded. Codes are the
// standard 3-digit Bank Indonesia codes plus the usual short names; the name
// patterns are a fallback for when the API sends a different code format.
const BANK_ICON_RULES: readonly {
  icon: string;
  codes: readonly string[];
  names: readonly RegExp[];
}[] = [
  {
    icon: `${BANK_ICON_BASE}/logo bank bca-01.webp`,
    codes: ["014", "BCA", "BBCA"],
    names: [/\bbca\b/, /central asia/],
  },
  {
    icon: `${BANK_ICON_BASE}/Bank_Mandiri_logo_2016.svg.webp`,
    codes: ["008", "MANDIRI", "BMRI"],
    names: [/mandiri/],
  },
  {
    icon: `${BANK_ICON_BASE}/Bank_Negara_Indonesia_logo_(2004)_(cropped).svg.webp`,
    codes: ["009", "BNI", "BBNI"],
    names: [/\bbni\b/, /negara indonesia/],
  },
  {
    icon: `${BANK_ICON_BASE}/1023.KL-a086521a.webp`,
    codes: ["022", "CIMB", "BNGA"],
    names: [/cimb/, /niaga/],
  },
  {
    icon: `${BANK_ICON_BASE}/Bank_Artha_Graha_Internasional-2 1.webp`,
    codes: ["037", "ARTHA", "ARTG"],
    names: [/artha graha/],
  },
  {
    icon: `${BANK_ICON_BASE}/BRI_2025 1.webp`,
    codes: ["002", "BRI", "BBRI"],
    names: [/\bbri\b/, /rakyat indonesia/],
  },
];

/** Local logo for a bank, or null (callers then show a generic bank icon). */
export function resolveReferralBankIcon(
  bankCode: string,
  bankName: string,
): string | null {
  const code = bankCode.trim().toUpperCase();
  const normalizedCode = /^\d{1,3}$/.test(code) ? code.padStart(3, "0") : code;
  const name = bankName.trim().toLowerCase();

  const byCode =
    normalizedCode === ""
      ? undefined
      : BANK_ICON_RULES.find((rule) => rule.codes.includes(normalizedCode));

  if (byCode) {
    return byCode.icon;
  }

  return (
    BANK_ICON_RULES.find((rule) => rule.names.some((pattern) => pattern.test(name)))
      ?.icon ?? null
  );
}

/** The only 400 that is "no data" rather than a failure: the customer has no bank account yet. */
export function isNoBankAccountMessage(message: string | undefined): boolean {
  return /^\s*data rekening tidak ditemukan\.?\s*$/i.test(message ?? "");
}
