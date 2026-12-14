import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";

import { TRADEPILOT_ID_PUBLIC_URL, TRADEPILOT_ID_REDIRECT_URI } from "@/lib/env";
import { describeError } from "@/lib/safe-log";
import {
  getLiveTradePilotLink,
  TradePilotApiError,
  type TradePilotLinkStatus,
} from "@/lib/trade-pilot/trade-pilot-api";
import type { TradePilotAccessContext } from "@/lib/trade-pilot/trade-pilot.types";

/*
 * Linked account TradePilot.id (model "Discord Connections").
 * get-sgb hanya mengurus redirect, `state`, dan PKCE; penukaran code dan
 * client secret ada di SGB-TP (`POST /v1/trade-pilot/link`).
 * Referensi: SGB-TP docs/TRADE_PILOT_V1_LINKED_ACCOUNT.md.
 */

export const TRADE_PILOT_LINK_COOKIE = "tp_link_oauth";
export const TRADE_PILOT_LINK_COOKIE_MAX_AGE = 10 * 60;
export const TRADE_PILOT_LINK_RETURN_TARGETS = ["account", "trade-pilot"] as const;
export type TradePilotLinkReturnTarget = (typeof TRADE_PILOT_LINK_RETURN_TARGETS)[number];

/** Hasil penautan yang dibawa ke halaman tujuan lewat `?tp_link=`. */
export const TRADE_PILOT_LINK_RESULTS = [
  "linked",
  "cancelled",
  "conflict",
  "invalid",
  "unavailable",
] as const;
export type TradePilotLinkResult = (typeof TRADE_PILOT_LINK_RESULTS)[number];

export function isTradePilotLinkConfigured(): boolean {
  return Boolean(TRADEPILOT_ID_PUBLIC_URL && TRADEPILOT_ID_REDIRECT_URI);
}

const attemptSchema = z.object({
  state: z.string().min(32),
  verifier: z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/),
  userId: z.string().regex(/^[a-f0-9]{64}$/),
  returnTo: z.enum(TRADE_PILOT_LINK_RETURN_TARGETS),
  locale: z.enum(["id", "en"]),
});
export type TradePilotLinkAttempt = z.infer<typeof attemptSchema>;

/** Buat state + PKCE (S256) dan URL consent TradePilot.id `/connect/sgb`. */
export function createTradePilotLinkAttempt(input: {
  userId: string;
  returnTo: TradePilotLinkReturnTarget;
  locale: "id" | "en";
}): { attempt: TradePilotLinkAttempt; authorizeUrl: string } {
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const url = new URL(`${TRADEPILOT_ID_PUBLIC_URL}/connect/sgb`);
  url.searchParams.set("redirect_uri", TRADEPILOT_ID_REDIRECT_URI);
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return {
    attempt: { state, verifier, userId: input.userId, returnTo: input.returnTo, locale: input.locale },
    authorizeUrl: url.toString(),
  };
}

export function encodeTradePilotLinkAttempt(attempt: TradePilotLinkAttempt): string {
  return Buffer.from(JSON.stringify(attempt), "utf8").toString("base64url");
}

export function decodeTradePilotLinkAttempt(value: string | undefined): TradePilotLinkAttempt | null {
  if (!value) return null;
  try {
    const parsed = attemptSchema.safeParse(JSON.parse(Buffer.from(value, "base64url").toString("utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Bandingkan state secara constant-time. */
export function tradePilotLinkStateMatches(expected: string, actual: string | null): boolean {
  if (!actual) return false;
  const left = Buffer.from(expected);
  const right = Buffer.from(actual);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Petakan error SGB-TP saat POST /link ke hasil yang ditampilkan di UI. */
export function tradePilotLinkResultFromError(error: unknown): TradePilotLinkResult {
  if (error instanceof TradePilotApiError) {
    if (error.code === "link_conflict") return "conflict";
    if (error.code === "link_invalid" || error.code === "invalid_request") return "invalid";
  }
  return "unavailable";
}

/** "budi.santoso@gmail.com" -> "b***o@gmail.com". Email asli tidak pernah dikirim ke TradePilot.id. */
export function maskTradePilotLinkEmail(email: string): string | null {
  const [local = "", domain = ""] = email.trim().toLowerCase().split("@");
  if (!local || !domain) return null;
  const head = local.slice(0, 1);
  const tail = local.length > 2 ? local.slice(-1) : "";
  return `${head}***${tail}@${domain}`;
}

export function tradePilotLinkReturnPath(
  locale: "id" | "en",
  target: TradePilotLinkReturnTarget,
  result: TradePilotLinkResult,
): string {
  const page = target === "account" ? "account" : "trade-pilot/analisis";
  return `/${locale}/client-area/${page}?tp_link=${result}`;
}

/**
 * Status link untuk render server. `null` bila belum dikonfigurasi atau
 * SGB-TP tidak bisa dihubungi — pemanggil TIDAK memblokir halaman karena itu
 * (gerbang yang sesungguhnya ada di SGB-TP: 403 link_required).
 */
export async function getTradePilotLinkStatus(
  access: TradePilotAccessContext,
  language: "id" | "en",
): Promise<TradePilotLinkStatus | null> {
  if (!access.allowed || !access.userId) return null;
  try {
    return await getLiveTradePilotLink({
      allowedModes: access.availableModes,
      language,
      userId: access.userId,
    });
  } catch (error) {
    if (!(error instanceof TradePilotApiError)) {
      console.error("[trade-pilot] link status failed", describeError(error));
    }
    return null;
  }
}

export function parseTradePilotLinkResult(value: string | string[] | undefined): TradePilotLinkResult | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return (TRADE_PILOT_LINK_RESULTS as readonly string[]).includes(raw ?? "")
    ? (raw as TradePilotLinkResult)
    : null;
}
