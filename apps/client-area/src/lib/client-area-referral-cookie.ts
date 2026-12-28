/**
 * The referral code saved by the website's /r/{code} link. Name and format must
 * match apps/website/src/lib/referral-link.ts.
 */
const REFERRAL_COOKIE_NAME = "sgb_ref";
const CODE_PATTERN = /^[A-Za-z0-9_-]{3,100}$/;

/** The saved code from a `document.cookie` string, or "" when absent or invalid. */
export function parseReferralCookie(cookies: string) {
  for (const part of cookies.split(";")) {
    const [name, value = ""] = part.trim().split("=");

    if (name === REFERRAL_COOKIE_NAME && CODE_PATTERN.test(value)) {
      return value;
    }
  }

  return "";
}

export function readReferralCookie() {
  return parseReferralCookie(document.cookie);
}

/** Expires both variants: host-only (local) and the shared production domain. */
export function clearReferralCookie() {
  const expired = `${REFERRAL_COOKIE_NAME}=; Max-Age=0; Path=/`;

  document.cookie = expired;

  if (window.location.hostname.endsWith("sg-berjangka.com")) {
    document.cookie = `${expired}; Domain=.sg-berjangka.com`;
  }
}
