import { referralUplineRequestSchema } from "@/lib/client-area-referral.shared";
import {
  callReferralApi,
  guardReferralRoute,
  logReferralFailure,
  mapReferralError,
  readReferralJsonBody,
  referralError,
  referralJson,
  rejectUnownedAccount,
} from "@/lib/client-area-referral.server";

/**
 * POST /api/client-area/referral/upline   { account, referralAccount }
 *
 * Links one of the customer's live accounts (the downline) to the account of
 * whoever referred them (the upline). This is a write that the customer cannot
 * undo, so it is never retried automatically — not even on a timeout, because
 * the first request may already have been saved.
 */
export async function POST(request: Request) {
  const guard = await guardReferralRoute(request);

  if (guard.response) {
    return guard.response;
  }

  const read = await readReferralJsonBody(request);

  if (!read.ok) {
    return read.response;
  }

  const parsed = referralUplineRequestSchema.safeParse(read.body);

  if (!parsed.success) {
    return referralError("invalid_input", 422);
  }

  const { account, referralAccount } = parsed.data;
  const forbidden = rejectUnownedAccount(guard.session, account);

  if (forbidden) {
    return forbidden;
  }

  // Same generic message as every other rejection, so nothing can be learned
  // about which accounts exist.
  if (account.toLowerCase() === referralAccount.toLowerCase()) {
    return referralError("referral_unavailable", 400);
  }

  try {
    await callReferralApi(guard.session, {
      path: "/api/v1/ca/submit/referral",
      jsonBody: { account, referral_account: referralAccount },
    });

    return referralJson({ ok: true });
  } catch (error) {
    logReferralFailure("referral-upline", error);

    return mapReferralError(error, {
      badRequest: "referral_unavailable",
      conflict: "already_referred",
    });
  }
}
