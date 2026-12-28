/**
 * Reads a `/sso/login/v2` response body, checking the cases in the order the
 * "API Login Web" guide gives. Pure: no network, no secrets.
 */
export type SgbLoginOutcome = {
  kind:
    | "blocked"
    | "failed"
    | "restricted"
    | "set_password"
    | "otp"
    | "success";
  /** Server message to show the customer, or "". */
  message: string;
  /** Root-level `failed_login`, or null when the response did not send it. */
  failedLogin: number | null;
  token: string;
};

/** The captcha token is only generated after more failures than this. */
export const LOGIN_CAPTCHA_FAILED_THRESHOLD = 2;

const MAX_MESSAGE_LENGTH = 300;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

export function readSgbLogin(payload: unknown): SgbLoginOutcome {
  const root = record(payload);
  const headers = record(root.headers);
  const data = record(root.data);
  const status = Number(headers.statusCode ?? root.statusCode ?? 200);
  const rawMessage = headers.message ?? root.message;
  const failed = Number(root.failed_login);
  const base = {
    message:
      typeof rawMessage === "string"
        ? rawMessage.trim().slice(0, MAX_MESSAGE_LENGTH)
        : "",
    failedLogin:
      root.failed_login !== undefined && Number.isFinite(failed)
        ? failed
        : null,
    token: typeof data.token === "string" ? data.token : "",
  };

  if (Number(data.isBlocked) === 1 || status === 429) {
    return { ...base, kind: "blocked" };
  }

  if (status !== 200) return { ...base, kind: "failed" };

  if ((root.errType ?? headers.errType) === "set-new-password") {
    return { ...base, kind: "restricted" };
  }

  if (
    Number(data.setNewPassword) === 1 ||
    (data.verify !== undefined && Number(data.verify) === 0)
  ) {
    return { ...base, kind: "set_password" };
  }

  return { ...base, kind: Number(data.otpRequired) === 1 ? "otp" : "success" };
}
