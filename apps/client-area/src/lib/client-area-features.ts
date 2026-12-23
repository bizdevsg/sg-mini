/**
 * Referral program switch. Off unless NEXT_PUBLIC_ENABLE_REFERRAL is exactly
 * "true"; the value is inlined at build time, so it must be set when building.
 * When off, the referral pages redirect, the sidebar slide is hidden and the
 * referral API routes answer 404.
 */
export const CLIENT_AREA_REFERRAL_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_REFERRAL === "true";

/**
 * Preview of the referral dashboard (Solid Circle). It renders DUMMY numbers
 * (there is no statistics API yet), so it must never be reachable by real
 * clients: it is on in `next dev`, and in a build only when
 * NEXT_PUBLIC_ENABLE_REFERRAL_DASHBOARD_PREVIEW is exactly "true". Also needs
 * CLIENT_AREA_REFERRAL_ENABLED. While on, the dashboard skips the live-account
 * and approval requirement so it can be reviewed with demo/UAT accounts.
 */
export const CLIENT_AREA_REFERRAL_DASHBOARD_PREVIEW =
  CLIENT_AREA_REFERRAL_ENABLED &&
  (process.env.NODE_ENV === "development" ||
    process.env.NEXT_PUBLIC_ENABLE_REFERRAL_DASHBOARD_PREVIEW === "true");
