/**
 * Referral program switch. Off unless NEXT_PUBLIC_ENABLE_REFERRAL is exactly
 * "true"; the value is inlined at build time, so it must be set when building.
 * When off, the referral pages redirect, the sidebar slide is hidden and the
 * referral API routes answer 404.
 */
export const CLIENT_AREA_REFERRAL_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_REFERRAL === "true";
