import { NextResponse } from "next/server";

import { createClientAreaSession } from "@/lib/client-area-auth";
import {
  getClientAreaDashboardHref,
  getClientAreaLoginHref,
} from "@/lib/client-area-session";
import { SGB_FLAVOR } from "@/lib/env";
import { describeError } from "@/lib/safe-log";
import { callSgbApi } from "@/lib/sgb-api/client";
import { buildSgbDeviceHeaders } from "@/lib/sgb-api/device";
import {
  clearPendingSgbOtpSession,
  getOrCreateSgbDeviceUuid,
} from "@/lib/sgb-session";
import { isSupportedLocale, type AppLocale } from "@/locales";

/** The SSO service issues 64 hex characters, valid for one use and 60 seconds. */
const CODE_PATTERN = /^[a-f0-9]{64}$/i;

type WebviewExchangeData = {
  token?: string;
};

function resolveLocale(value: string | null): AppLocale {
  return value && isSupportedLocale(value) ? value : "id";
}

/**
 * Only same-site Client Area paths may be used as the landing page, so the
 * `next` parameter can never turn this route into an open redirect.
 */
function resolveLandingPath(value: string | null, locale: AppLocale): string {
  const prefix = `/${locale}/client-area`;

  if (
    value &&
    value.startsWith(prefix) &&
    !value.startsWith("//") &&
    !value.includes("\\") &&
    !value.includes("://") &&
    !value.startsWith(`${prefix}/login`)
  ) {
    return value;
  }

  return getClientAreaDashboardHref(locale);
}

/** Relative Location: correct behind proxies/tunnels that hide the public host. */
function redirectTo(path: string) {
  return new NextResponse(null, {
    status: 302,
    headers: {
      Location: path,
      "Cache-Control": "private, no-store, max-age=0",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

/**
 * GET /api/client-area/webview-login?code=<64 hex>&locale=id&next=/id/client-area
 *
 * Entry point for the mobile app's WebView: exchanges the one-time code for a
 * web token (POST /sso/webview-login/exchange) and starts the Client Area
 * session, so the customer does not log in again. proxy.ts sends any
 * `/{locale}/client-area/**?code=...` request here.
 *
 * The exchange runs here, once per request, rather than in a React effect: a
 * code can be used a single time, and effects run twice under Strict Mode. Any
 * failure falls back to the normal login page. The code never appears in the
 * landing URL, and it is never logged.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const locale = resolveLocale(params.get("locale"));
  const loginHref = getClientAreaLoginHref(locale);
  const code = params.get("code")?.trim() ?? "";

  if (!CODE_PATTERN.test(code)) {
    return redirectTo(loginHref);
  }

  try {
    const deviceUuid = await getOrCreateSgbDeviceUuid();
    const deviceHeaders = await buildSgbDeviceHeaders(deviceUuid);

    // HTTP is always 200; callSgbApi reads headers.statusCode, so a 400
    // ("Invalid or expired code") or 500 arrives here as a thrown SgbApiError.
    const exchange = await callSgbApi<WebviewExchangeData>({
      method: "POST",
      host: "sso",
      path: "/sso/webview-login/exchange",
      flavor: SGB_FLAVOR,
      mode: "normal",
      deviceHeaders,
      jsonBody: { code },
    });
    let token = exchange.newToken ?? exchange.data?.token;

    if (!token) {
      return redirectTo(loginHref);
    }

    let accounts: unknown = null;

    try {
      const listAccount = await callSgbApi({
        method: "GET",
        host: "sso",
        path: "/sso/list-account/v1",
        flavor: SGB_FLAVOR,
        mode: "normal",
        token,
        deviceHeaders,
      });
      accounts = listAccount.data;
      token = listAccount.newToken ?? token;
    } catch (error) {
      // Same as the normal login: the session is still created without the
      // account list; the profile call fills in the rest.
      console.error("[webview-login] list-account failed", describeError(error));
    }

    // The exchange response has no email (only user.name/id/type); the real
    // name and email arrive with the customer profile after the page loads.
    await createClientAreaSession({ token, email: "", accounts }, false);
    await clearPendingSgbOtpSession();

    return redirectTo(resolveLandingPath(params.get("next"), locale));
  } catch (error) {
    console.error("[webview-login] exchange failed", describeError(error));

    return redirectTo(loginHref);
  }
}
