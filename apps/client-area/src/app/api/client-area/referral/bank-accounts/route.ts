import {
  isNoBankAccountMessage,
  parseReferralBankAccounts,
  referralBankAccountsRequestSchema,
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
import { SgbApiError } from "@/lib/sgb-api/client";

/**
 * POST /api/client-area/referral/bank-accounts   { account }
 *
 * The customer's registered bank accounts for one of their live accounts.
 * Only masked data leaves the server: the full account number and the e-mail
 * from the upstream payload are dropped before the response is built.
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

  const parsed = referralBankAccountsRequestSchema.safeParse(read.body);

  if (!parsed.success) {
    return referralError("invalid_input", 422);
  }

  const { account } = parsed.data;
  const forbidden = rejectUnownedAccount(guard.session, account);

  if (forbidden) {
    return forbidden;
  }

  try {
    const result = await callReferralApi(guard.session, {
      path: "/api/v1/ca/get/rekening",
      jsonBody: { account },
    });
    const accounts = parseReferralBankAccounts(result.data);

    if (!accounts) {
      console.error("[referral-bank-accounts] response did not match the contract");

      return referralError("unavailable", 502);
    }

    return referralJson({ accounts });
  } catch (error) {
    // "No bank account on file" comes back as a 400; for the customer that is
    // an empty list, not an outage. Any other 400 stays an error.
    if (
      error instanceof SgbApiError &&
      error.httpStatus === 400 &&
      isNoBankAccountMessage(error.message)
    ) {
      return referralJson({ accounts: [] });
    }

    logReferralFailure("referral-bank-accounts", error);

    return mapReferralError(error, { badRequest: "unavailable" });
  }
}
