import { guardReferralRoute, referralJson } from "@/lib/client-area-referral.server";
import { liveAccountIds } from "@/types/account-summary";

/**
 * GET /api/client-area/referral/accounts
 *
 * The customer's own live (non-demo) account numbers, taken from the encrypted
 * session — no upstream call. The referral program is for live accounts only.
 */
export async function GET(request: Request) {
  const guard = await guardReferralRoute(request);

  if (guard.response) {
    return guard.response;
  }

  return referralJson({ accounts: liveAccountIds(guard.session.accounts) });
}
