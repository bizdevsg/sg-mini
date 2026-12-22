import {
  referralRequestSchema,
  selectReferralBankForRequest,
} from "@/lib/client-area-referral.shared";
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
 * POST /api/client-area/referral/request   { account, bankAccountId }
 *
 * Applies for permission to share referral codes (an admin approves it later).
 * The browser only knows the masked bank list, so it names the chosen row by
 * `id`. The bank id and the FULL account number are looked up here, from a
 * fresh `get/rekening` call, and are never sent back to the browser.
 *
 * Never retried automatically: a timeout may still have saved the request, and
 * asking again then returns a 409 that the UI shows as "already requested".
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

  const parsed = referralRequestSchema.safeParse(read.body);

  if (!parsed.success) {
    return referralError("invalid_input", 422);
  }

  const { account, bankAccountId } = parsed.data;
  const forbidden = rejectUnownedAccount(guard.session, account);

  if (forbidden) {
    return forbidden;
  }

  try {
    const banks = await callReferralApi(guard.session, {
      path: "/api/v1/ca/get/rekening",
      jsonBody: { account },
    });
    const bank = selectReferralBankForRequest(banks.data, bankAccountId);

    if (!bank) {
      return referralError("bank_unavailable", 400);
    }

    await callReferralApi(guard.session, {
      path: "/api/v1/ca/request/referral",
      jsonBody: {
        account,
        bankId: bank.bankId,
        bankAccount: bank.bankAccount,
      },
    });

    return referralJson({ ok: true });
  } catch (error) {
    logReferralFailure("referral-request", error);

    return mapReferralError(error, {
      badRequest: "bank_unavailable",
      conflict: "request_conflict",
    });
  }
}
