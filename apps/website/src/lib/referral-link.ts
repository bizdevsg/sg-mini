/**
 * Referral links: /r/{code} remembers the inviter's code in a cookie so the
 * Client Area can prefill its referral form later. The cookie name and the code
 * format must match apps/client-area/src/lib/client-area-referral-cookie.ts.
 */
export const REFERRAL_COOKIE_NAME = "sgb_ref";
export const REFERRAL_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

const CODE_PATTERN = /^[A-Za-z0-9_-]{3,100}$/;
const SHARED_DOMAIN = "sg-berjangka.com";

export function parseReferralCode(value: string) {
  return CODE_PATTERN.test(value) ? value : null;
}

/**
 * ".sg-berjangka.com" on production hosts so the Client Area subdomain can read
 * the cookie; host-only anywhere else (localhost ports already share cookies).
 */
export function resolveReferralCookieDomain(host: string) {
  const hostname = host.split(":")[0].toLowerCase();

  return hostname === SHARED_DOMAIN || hostname.endsWith(`.${SHARED_DOMAIN}`)
    ? `.${SHARED_DOMAIN}`
    : undefined;
}
