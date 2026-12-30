"use client";

import { clientAreaFetch } from "@/lib/client-area-fetch";
import type {
  ReferralBankAccount,
  ReferralErrorCode,
} from "@/lib/client-area-referral.shared";

import type { getMessages } from "@/locales";

/** Locale copy for the whole referral page (shared by the registration steps and the upline form). */
export type ReferralPageCopy = ReturnType<
  typeof getMessages
>["clientArea"]["referralPage"];

export type ReferralClientErrorCode = ReferralErrorCode | "network";

export type ReferralClientResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: ReferralClientErrorCode };

const KNOWN_CODES: ReadonlySet<string> = new Set<ReferralClientErrorCode>([
  "invalid_input",
  "invalid_file",
  "file_too_large",
  "account_forbidden",
  "already_referred",
  "referral_unavailable",
  "request_conflict",
  "bank_unavailable",
  "rate_limited",
  "timeout",
  "unavailable",
  "network",
]);

async function readFailure(response: Response): Promise<ReferralClientErrorCode> {
  try {
    const body: unknown = await response.json();
    const code =
      body && typeof body === "object" && "error" in body
        ? (body as { error: unknown }).error
        : null;

    if (typeof code === "string" && KNOWN_CODES.has(code)) {
      return code as ReferralClientErrorCode;
    }
  } catch {
    // Not JSON (for example a proxy error page): fall through.
  }

  return response.status === 429 ? "rate_limited" : "unavailable";
}

async function send<T>(
  url: string,
  init: RequestInit,
  parse: (body: unknown) => T | null,
): Promise<ReferralClientResult<T>> {
  let response: Response;

  try {
    response = await clientAreaFetch(url, init);
  } catch {
    // Network failure, or the session-expired redirect that is already underway.
    return { ok: false, code: "network" };
  }

  if (!response.ok) {
    return { ok: false, code: await readFailure(response) };
  }

  try {
    const parsed = parse(await response.json());

    return parsed === null
      ? { ok: false, code: "unavailable" }
      : { ok: true, data: parsed };
  } catch {
    return { ok: false, code: "unavailable" };
  }
}

function jsonInit(body: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function readField(body: unknown, key: string): unknown {
  return body && typeof body === "object" && key in body
    ? (body as Record<string, unknown>)[key]
    : null;
}

export function fetchReferralAccounts() {
  return send<string[]>("/api/client-area/referral/accounts", {}, (body) => {
    const accounts = readField(body, "accounts");

    return Array.isArray(accounts) &&
      accounts.every((item): item is string => typeof item === "string")
      ? accounts
      : null;
  });
}

// The server already masks this data, so it is checked against the masked
// shape (`ReferralBankAccount`), not the raw upstream one.
function parseMaskedBankAccounts(value: unknown): ReferralBankAccount[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const result: ReferralBankAccount[] = [];

  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      typeof (item as ReferralBankAccount).maskedNumber !== "string" ||
      !["string", "number"].includes(typeof (item as ReferralBankAccount).id)
    ) {
      return null;
    }

    result.push(item as ReferralBankAccount);
  }

  return result;
}

export function fetchReferralBankAccounts(account: string) {
  return send<ReferralBankAccount[]>(
    "/api/client-area/referral/bank-accounts",
    jsonInit({ account }),
    (body) => parseMaskedBankAccounts(readField(body, "accounts")),
  );
}

export function uploadReferralNpwp(account: string, file: File) {
  const form = new FormData();
  form.set("account", account);
  form.set("file", file);

  return send<true>(
    "/api/client-area/referral/npwp",
    { method: "POST", body: form },
    () => true,
  );
}

/** Applies to share referral codes; `bankAccountId` is the `id` of a row from the masked bank list. */
export function submitReferralRequest(account: string, bankAccountId: string) {
  return send<true>(
    "/api/client-area/referral/request",
    jsonInit({ account, bankAccountId }),
    () => true,
  );
}

export function submitReferralUpline(account: string, referralAccount: string) {
  return send<true>(
    "/api/client-area/referral/upline",
    jsonInit({ account, referralAccount }),
    () => true,
  );
}
