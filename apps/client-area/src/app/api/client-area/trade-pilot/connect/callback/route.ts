import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { withApiProtectionHeaders } from "@/lib/api-protection";
import { getClientAreaLoginHref } from "@/lib/client-area-session";
import { TRADEPILOT_ID_REDIRECT_URI } from "@/lib/env";
import { getClientAreaTradePilotIdentity } from "@/lib/client-area-trade-pilot-entitlement";
import { getTradePilotAccessContext } from "@/lib/trade-pilot/trade-pilot-access";
import { linkLiveTradePilotAccount } from "@/lib/trade-pilot/trade-pilot-api";
import {
  decodeTradePilotLinkAttempt,
  maskTradePilotLinkEmail,
  TRADE_PILOT_LINK_COOKIE,
  tradePilotLinkResultFromError,
  tradePilotLinkReturnPath,
  tradePilotLinkStateMatches,
  type TradePilotLinkResult,
} from "@/lib/trade-pilot/trade-pilot-link";

const NO_STORE = { cacheControl: "private, no-store, max-age=0" };

/**
 * GET — redirect_uri OAuth: TradePilot.id mengarahkan browser kembali ke sini
 * dengan `?code&state` (atau tanpa `code` bila nasabah klik Batal).
 *
 * Sengaja TIDAK memakai protectSameOriginBrowserApiRoute: request ini datang
 * dari navigasi cross-site (tradepilot.id), jadi sec-fetch-site = cross-site.
 * Proteksi CSRF-nya adalah `state` yang harus cocok dengan cookie httpOnly
 * hasil GET /connect, plus sesi nasabah yang sama dengan saat penautan dimulai.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const cookieStore = await cookies();
  const attempt = decodeTradePilotLinkAttempt(cookieStore.get(TRADE_PILOT_LINK_COOKIE)?.value);
  // Cookie sekali pakai: hapus apa pun hasilnya.
  cookieStore.delete({ name: TRADE_PILOT_LINK_COOKIE, path: "/api/client-area/trade-pilot/connect" });

  const base = TRADEPILOT_ID_REDIRECT_URI || request.url;
  const finish = (path: string) =>
    withApiProtectionHeaders(NextResponse.redirect(new URL(path, base), 303), NO_STORE);
  const done = (result: TradePilotLinkResult) =>
    finish(tradePilotLinkReturnPath(attempt?.locale ?? "id", attempt?.returnTo ?? "account", result));

  if (!attempt || !tradePilotLinkStateMatches(attempt.state, params.get("state"))) {
    return done("invalid");
  }

  const access = await getTradePilotAccessContext();
  if (!access.authenticated || !access.userId) {
    return finish(getClientAreaLoginHref(attempt.locale));
  }
  // Sesi berganti di tengah penautan: jangan tautkan ke nasabah lain.
  if (access.userId !== attempt.userId || !access.allowed) return done("invalid");

  const code = params.get("code");
  if (!code) return done("cancelled");

  const identity = await getClientAreaTradePilotIdentity();
  try {
    await linkLiveTradePilotAccount(
      { allowedModes: access.availableModes, language: attempt.locale, userId: access.userId },
      {
        code,
        codeVerifier: attempt.verifier,
        redirectUri: TRADEPILOT_ID_REDIRECT_URI,
        displayLabel: identity ? maskTradePilotLinkEmail(identity.email) : null,
      },
    );
    return done("linked");
  } catch (error) {
    return done(tradePilotLinkResultFromError(error));
  }
}
