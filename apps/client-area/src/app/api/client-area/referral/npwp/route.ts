import {
  detectReferralImageType,
  REFERRAL_MAX_NPWP_BYTES,
  REFERRAL_UPLOAD_OVERHEAD_BYTES,
  referralAccountSchema,
} from "@/lib/client-area-referral.shared";
import {
  callReferralApi,
  guardReferralRoute,
  logReferralFailure,
  mapReferralError,
  referralError,
  referralJson,
  rejectUnownedAccount,
} from "@/lib/client-area-referral.server";

const UPLOAD_TIMEOUT_MS = 30_000;

/**
 * POST /api/client-area/referral/npwp   multipart: account, file
 *
 * Forwards an (optional) NPWP photo. The browser's file type and name are not
 * trusted: the image kind comes from the file's magic bytes and the upstream
 * file name is neutral. Oversized requests are refused from Content-Length
 * before the body is read.
 */
export async function POST(request: Request) {
  const guard = await guardReferralRoute(request);

  if (guard.response) {
    return guard.response;
  }

  const declaredLength = Number(request.headers.get("content-length"));

  if (!Number.isFinite(declaredLength) || declaredLength <= 0) {
    return referralError("invalid_input", 411);
  }

  if (declaredLength > REFERRAL_MAX_NPWP_BYTES + REFERRAL_UPLOAD_OVERHEAD_BYTES) {
    return referralError("file_too_large", 413);
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return referralError("invalid_input", 400);
  }

  const parsedAccount = referralAccountSchema.safeParse(form.get("account"));

  if (!parsedAccount.success) {
    return referralError("invalid_input", 422);
  }

  const account = parsedAccount.data;
  const forbidden = rejectUnownedAccount(guard.session, account);

  if (forbidden) {
    return forbidden;
  }

  const file = form.get("file");

  if (!(file instanceof File) || file.size <= 0) {
    return referralError("invalid_file", 400);
  }

  if (file.size > REFERRAL_MAX_NPWP_BYTES) {
    return referralError("file_too_large", 413);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const imageType = detectReferralImageType(bytes);

  if (!imageType) {
    return referralError("invalid_file", 400);
  }

  const upload = new FormData();
  upload.set("account", account);
  upload.set(
    "file",
    new Blob([bytes], { type: imageType.mime }),
    `npwp.${imageType.extension}`,
  );

  try {
    await callReferralApi(guard.session, {
      path: "/api/v1/ca/uploadcustomertax",
      formData: upload,
      timeoutMs: UPLOAD_TIMEOUT_MS,
    });

    return referralJson({ ok: true });
  } catch (error) {
    logReferralFailure("referral-npwp", error);

    return mapReferralError(error, { badRequest: "invalid_file" });
  }
}
