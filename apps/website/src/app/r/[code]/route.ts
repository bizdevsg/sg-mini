import { NextResponse, type NextRequest } from "next/server";

import { PUBLIC_CLIENT_SITE_URL, PUBLIC_REGISTER_URL } from "@/lib/env";
import {
  parseReferralCode,
  REFERRAL_COOKIE_MAX_AGE_SECONDS,
  REFERRAL_COOKIE_NAME,
  resolveReferralCookieDomain,
} from "@/lib/referral-link";

// `next dev` stays on localhost: straight to the local Client Area form, so the
// prefill can be tried without leaving for the real registration site.
const DESTINATION_URL =
  process.env.NODE_ENV === "development"
    ? `${PUBLIC_CLIENT_SITE_URL}/id/client-area/account/kode-referal`
    : PUBLIC_REGISTER_URL;

/** GET /r/{code}: remember the referral code, then continue to registration. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const code = parseReferralCode((await params).code);
  const response = NextResponse.redirect(DESTINATION_URL);
  response.headers.set("Cache-Control", "no-store");

  if (code) {
    // Readable by script on purpose: the Client Area form prefills from it. The
    // code is already public in the link, and the customer still confirms it.
    response.cookies.set(REFERRAL_COOKIE_NAME, code, {
      domain: resolveReferralCookieDomain(request.headers.get("host") ?? ""),
      maxAge: REFERRAL_COOKIE_MAX_AGE_SECONDS,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  return response;
}
