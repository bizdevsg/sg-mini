import "server-only";

import { NextResponse } from "next/server";

import {
  protectSameOriginBrowserApiRoute,
  withApiProtectionHeaders,
} from "@/lib/api-protection";
import { getActiveSgbSession, rotateToken } from "@/lib/client-area-auth";
import { CLIENT_AREA_REFERRAL_ENABLED } from "@/lib/client-area-features";
import type { ReferralErrorCode } from "@/lib/client-area-referral.shared";
import { SGB_FLAVOR } from "@/lib/env";
import { describeError } from "@/lib/safe-log";
import { callSgbApi, SgbApiError } from "@/lib/sgb-api/client";
import { buildSgbDeviceHeaders } from "@/lib/sgb-api/device";
import {
  getOrCreateSgbDeviceUuid,
  type SgbClientAreaSessionPayload,
} from "@/lib/sgb-session";
import { isOwnedLiveAccount } from "@/types/account-summary";

const NO_STORE = { cacheControl: "private, no-store, max-age=0" };

export function referralJson(body: unknown, status = 200) {
  return withApiProtectionHeaders(NextResponse.json(body, { status }), NO_STORE);
}

export function referralError(code: ReferralErrorCode, status: number) {
  return referralJson({ error: code }, status);
}

type GuardResult =
  | { session: SgbClientAreaSessionPayload; response?: undefined }
  | { response: Response; session?: undefined };

/**
 * Common gate for every referral route: feature switch (404 when off),
 * same-origin protection, then an active Client Area session.
 */
export async function guardReferralRoute(request: Request): Promise<GuardResult> {
  if (!CLIENT_AREA_REFERRAL_ENABLED) {
    return { response: referralJson({ error: "not_found" }, 404) };
  }

  const blocked = protectSameOriginBrowserApiRoute(request);

  if (blocked) {
    return { response: blocked };
  }

  const session = await getActiveSgbSession();

  if (!session) {
    return { response: referralJson({ error: "SESSION_EXPIRED" }, 401) };
  }

  return { session };
}

/**
 * The `account` sent by the browser is untrusted: it must be one of the
 * session's live accounts. Returns a 403 response, or null when it is fine.
 * Call this BEFORE any upstream request.
 */
export function rejectUnownedAccount(
  session: SgbClientAreaSessionPayload,
  account: string,
): Response | null {
  return isOwnedLiveAccount(session.accounts, account)
    ? null
    : referralError("account_forbidden", 403);
}

const MAX_JSON_BODY_BYTES = 4096;

type JsonBodyResult =
  | { ok: true; body: unknown; response?: undefined }
  | { ok: false; response: Response; body?: undefined };

/** Reads a small JSON request body; rejects oversized or malformed bodies. */
export async function readReferralJsonBody(
  request: Request,
): Promise<JsonBodyResult> {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);

  if (Number.isFinite(declaredLength) && declaredLength > MAX_JSON_BODY_BYTES) {
    return { ok: false, response: referralError("invalid_input", 413) };
  }

  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false, response: referralError("invalid_input", 400) };
  }
}

type CallReferralApiOptions = {
  path: string;
  jsonBody?: unknown;
  formData?: FormData;
  timeoutMs?: number;
};

/**
 * POST to a /api/v1/ca/* endpoint with the session's bearer token. A token the
 * server rotated is persisted even when the call fails — the old one may
 * already be invalid upstream. There is deliberately no retry: a request that
 * timed out may still have been saved.
 */
export async function callReferralApi<T = unknown>(
  session: SgbClientAreaSessionPayload,
  options: CallReferralApiOptions,
) {
  const deviceUuid = await getOrCreateSgbDeviceUuid();

  try {
    const result = await callSgbApi<T>({
      method: "POST",
      host: "register",
      path: options.path,
      flavor: SGB_FLAVOR,
      mode: "normal",
      token: session.token,
      deviceHeaders: await buildSgbDeviceHeaders(deviceUuid),
      jsonBody: options.jsonBody,
      formData: options.formData,
      timeoutMs: options.timeoutMs,
    });

    if (result.newToken && result.newToken !== session.token) {
      await rotateToken(result.newToken);
    }

    return result;
  } catch (error) {
    if (
      error instanceof SgbApiError &&
      error.newToken &&
      error.newToken !== session.token
    ) {
      await rotateToken(error.newToken);
    }

    throw error;
  }
}

type ErrorOverrides = {
  /** What an upstream HTTP 400 means for this route (default: invalid input). */
  badRequest?: ReferralErrorCode;
  /** What an upstream HTTP 409 means for this route (default: unavailable). */
  conflict?: ReferralErrorCode;
};

/**
 * Maps any failure to an internal error code. The raw upstream message is never
 * returned — for the upline lookup it could reveal which accounts exist.
 */
export function mapReferralError(
  error: unknown,
  overrides: ErrorOverrides = {},
): Response {
  if (error instanceof SgbApiError) {
    if (error.kind === "session_expired" || error.httpStatus === 401) {
      return referralJson({ error: "SESSION_EXPIRED" }, 401);
    }

    switch (error.httpStatus) {
      case 403:
        return referralError("account_forbidden", 403);
      case 409:
        return referralError(overrides.conflict ?? "unavailable", 409);
      case 422:
        return referralError("invalid_input", 422);
      case 429:
        return referralError("rate_limited", 429);
      case 400:
        return referralError(overrides.badRequest ?? "invalid_input", 400);
    }

    if (error.kind === "timeout") {
      return referralError("timeout", 504);
    }
  }

  return referralError("unavailable", 502);
}

/** Server log line for a failed call; long digit runs (account/bank numbers) are redacted. */
export function logReferralFailure(tag: string, error: unknown) {
  console.error(
    `[${tag}] upstream call failed`,
    describeError(error).replace(/\d{6,}/g, "[redacted]"),
  );
}
