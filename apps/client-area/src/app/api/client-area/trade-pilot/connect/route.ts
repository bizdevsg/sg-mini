import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  protectSameOriginBrowserApiRoute,
  withApiProtectionHeaders,
} from "@/lib/api-protection";
import { getClientAreaLoginHref } from "@/lib/client-area-session";
import { TRADEPILOT_ID_REDIRECT_URI } from "@/lib/env";
import { shouldUseSecureClientAreaCookie } from "@/lib/sgb-session";
import { getTradePilotAccessContext } from "@/lib/trade-pilot/trade-pilot-access";
import { unlinkLiveTradePilotAccount } from "@/lib/trade-pilot/trade-pilot-api";
import {
  createTradePilotLinkAttempt,
  encodeTradePilotLinkAttempt,
  isTradePilotLinkConfigured,
  TRADE_PILOT_LINK_COOKIE,
  TRADE_PILOT_LINK_COOKIE_MAX_AGE,
  TRADE_PILOT_LINK_RETURN_TARGETS,
  tradePilotLinkReturnPath,
  type TradePilotLinkReturnTarget,
} from "@/lib/trade-pilot/trade-pilot-link";
import {
  authorizeTradePilotRoute,
  rateLimitTradePilotRoute,
  tradePilotJson,
  tradePilotRouteError,
} from "@/lib/trade-pilot/trade-pilot-route";

const NO_STORE = { cacheControl: "private, no-store, max-age=0" };

function redirectTo(request: Request, target: string) {
  // Basis URL publik dari konfigurasi (bukan Host request) supaya benar di
  // belakang reverse proxy; fallback ke request.url untuk dev.
  const base = TRADEPILOT_ID_REDIRECT_URI || request.url;
  return withApiProtectionHeaders(NextResponse.redirect(new URL(target, base), 303), NO_STORE);
}

/**
 * GET — mulai penautan akun TradePilot.id: buat state + PKCE, simpan di cookie
 * httpOnly berumur 10 menit, lalu arahkan browser (top-level) ke halaman
 * consent TradePilot.id `/connect/sgb`.
 * Query: `returnTo=account|trade-pilot`, `lang=id|en`.
 */
export async function GET(request: Request) {
  const blocked = protectSameOriginBrowserApiRoute(request);
  if (blocked) return blocked;

  const params = new URL(request.url).searchParams;
  const locale = params.get("lang") === "en" ? "en" : "id";
  const requested = params.get("returnTo");
  const returnTo: TradePilotLinkReturnTarget = (TRADE_PILOT_LINK_RETURN_TARGETS as readonly string[]).includes(
    requested ?? "",
  )
    ? (requested as TradePilotLinkReturnTarget)
    : "account";

  const access = await getTradePilotAccessContext();
  if (!access.authenticated || !access.userId) {
    return redirectTo(request, getClientAreaLoginHref(locale));
  }
  if (!access.allowed) {
    return redirectTo(request, `/${locale}/client-area/trade-pilot/analisis`);
  }
  if (!isTradePilotLinkConfigured()) {
    console.error("[trade-pilot] link not configured: TRADEPILOT_ID_PUBLIC_URL / TRADEPILOT_ID_REDIRECT_URI");
    return redirectTo(request, tradePilotLinkReturnPath(locale, returnTo, "unavailable"));
  }

  const { attempt, authorizeUrl } = createTradePilotLinkAttempt({ userId: access.userId, returnTo, locale });
  (await cookies()).set({
    name: TRADE_PILOT_LINK_COOKIE,
    value: encodeTradePilotLinkAttempt(attempt),
    httpOnly: true,
    // Lax: cookie ikut terkirim saat TradePilot.id meredirect balik (top-level GET).
    sameSite: "lax",
    secure: await shouldUseSecureClientAreaCookie(),
    path: "/api/client-area/trade-pilot/connect",
    maxAge: TRADE_PILOT_LINK_COOKIE_MAX_AGE,
  });
  return withApiProtectionHeaders(NextResponse.redirect(authorizeUrl, 303), NO_STORE);
}

/** DELETE — putuskan penautan akun TradePilot.id (SGB-TP juga mencabut di TradePilot.id). */
export async function DELETE(request: Request) {
  const auth = await authorizeTradePilotRoute(request);
  if (auth.response) return auth.response;
  const limited = rateLimitTradePilotRoute(auth.context, "link", 10);
  if (limited) return limited;

  try {
    return tradePilotJson(await unlinkLiveTradePilotAccount(auth.context));
  } catch (error) {
    return tradePilotRouteError(error);
  }
}
