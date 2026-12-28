"use server";

import { describeError } from "@/lib/safe-log";
import { redirect } from "next/navigation";

import {
  createClientAreaSession,
  getClientAreaDashboardHref,
} from "@/lib/client-area-auth";
import { CLIENT_AREA_SKIP_OTP, SGB_FLAVOR } from "@/lib/env";
import { readSgbLogin } from "@/lib/client-area-login.shared";
import { callSgbApi, SgbApiError } from "@/lib/sgb-api/client";
import { encryptSgbPassword } from "@/lib/sgb-api/crypto";
import {
  buildSgbDeviceBodyFields,
  buildSgbDeviceHeaders,
} from "@/lib/sgb-api/device";
import {
  clearPendingSgbOtpSession,
  createPendingSgbOtpSession,
  getOrCreateSgbDeviceUuid,
} from "@/lib/sgb-session";
import { getMessages, isSupportedLocale, type AppLocale } from "@/locales";

export type ClientAreaLoginState = {
  status: "idle" | "error" | "otp_required";
  message: string;
  /** Latest `failed_login` counter; decides whether to send a captcha token. */
  failedLogin: number;
};

function resolveLocale(value: string): AppLocale {
  return isSupportedLocale(value) ? value : "id";
}

type SgbLoginResponseData = {
  token?: string;
};

function requiresOtpAuthorization(message: string | undefined) {
  if (!message) {
    return false;
  }

  return /\b(?:need|needs|require|requires|required)\s+otp(?:\s+authorization)?\b/i.test(
    message,
  );
}

type LoginMessages = ReturnType<typeof getMessages>["clientArea"]["login"];

function resolveLoginErrorMessage(
  error: unknown,
  login: LoginMessages,
): string {
  if (!(error instanceof SgbApiError)) {
    if (
      error instanceof Error &&
      /SGB_PASSWORD_PASSPHRASE|CLIENT_AREA_SESSION_SECRET/i.test(error.message)
    ) {
      return login.errorSessionConfiguration;
    }

    return login.errorServer;
  }

  if (/captcha/i.test(error.message)) {
    return login.errorCaptchaFailed;
  }

  if (
    /invalid\s+(?:account|email|password|credential)/i.test(error.message) ||
    /(?:account|email|password|credential).*(?:invalid|incorrect|wrong)/i.test(
      error.message,
    )
  ) {
    return login.errorInvalidCredentials;
  }

  switch (error.kind) {
    case "network":
      return login.errorNetwork;
    case "timeout":
      return login.errorTimeout;
    case "session_expired":
      return login.errorSessionExpired;
    case "invalid_response":
    case "business":
      return login.errorServer;
  }

  return login.errorServer;
}

export async function submitClientAreaLogin(
  prevState: ClientAreaLoginState,
  formData: FormData,
): Promise<ClientAreaLoginState> {
  const locale = resolveLocale(String(formData.get("locale") ?? ""));
  const login = getMessages(locale).clientArea.login;
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();
  const captchaToken = String(formData.get("token_captcha") ?? "").trim();
  const rememberMe = formData.get("rememberMe") === "on";

  let failedLogin = prevState.failedLogin;
  const fail = (message: string): ClientAreaLoginState => ({
    status: "error",
    message,
    failedLogin,
  });

  if (!email || !password) {
    return fail(login.errorRequired);
  }

  const deviceUuid = await getOrCreateSgbDeviceUuid();
  const deviceHeaders = await buildSgbDeviceHeaders(deviceUuid);
  const deviceBodyFields = await buildSgbDeviceBodyFields(deviceUuid);

  let token: string | undefined;
  let loginTokenMissing = true;
  let otpRequired = false;
  try {
    const loginResult = await callSgbApi<SgbLoginResponseData>({
      method: "POST",
      host: "sso",
      path: "/sso/login/v2",
      flavor: SGB_FLAVOR,
      mode: "normal",
      deviceHeaders,
      jsonBody: {
        email,
        password: encryptSgbPassword(password),
        token_captcha: captchaToken,
        ...deviceBodyFields,
      },
    });
    const outcome = readSgbLogin(loginResult.payload);
    failedLogin = outcome.failedLogin ?? failedLogin;

    if (outcome.kind === "blocked" || outcome.kind === "restricted") {
      return fail(outcome.message || login.errorServer);
    }

    if (outcome.kind === "failed") {
      return fail(outcome.message || login.errorInvalidCredentials);
    }

    if (outcome.kind === "set_password") {
      return fail(login.errorSetNewPassword);
    }

    loginTokenMissing = !loginResult.data?.token;
    token = loginResult.newToken ?? loginResult.data?.token;
    otpRequired =
      outcome.kind === "otp" || requiresOtpAuthorization(loginResult.message);
  } catch (error) {
    console.error("[client-area-login] SGB login call failed", describeError(error));

    if (error instanceof SgbApiError && error.payload) {
      const outcome = readSgbLogin(error.payload);
      failedLogin = outcome.failedLogin ?? failedLogin;

      // Show the server's message, except where ours is already specific.
      const localized = resolveLoginErrorMessage(error, login);

      return fail(
        localized === login.errorServer && outcome.message
          ? outcome.message
          : localized,
      );
    }

    return fail(resolveLoginErrorMessage(error, login));
  }

  if ((otpRequired || loginTokenMissing) && CLIENT_AREA_SKIP_OTP) {
    console.warn(
      "[client-area-login] CLIENT_AREA_SKIP_OTP active — OTP skipped, " +
        "creating dev-only session with a placeholder token.",
    );
    await createClientAreaSession(
      { token: "dev-skip-otp", email, accounts: null },
      rememberMe,
    );
    await clearPendingSgbOtpSession();
    redirect(getClientAreaDashboardHref(locale));
  }

  if (otpRequired || loginTokenMissing) {
    // UAT can return a temporary data.token together with a successful
    // "need OTP Authorization" message. That token must only authorize the
    // OTP endpoints and must never be promoted to an authenticated session.
    const preliminaryToken = token ?? "";
    console.info(
      "[client-area-login] Login requires OTP verification — " +
        "routing to OTP verification flow. Preliminary token present: " +
        Boolean(preliminaryToken),
    );

    if (!preliminaryToken) {
      return fail(login.errorSessionExpired);
    }

    await createPendingSgbOtpSession({
      token: preliminaryToken,
      email,
      rememberMe,
    });

    return {
      status: "otp_required",
      message: "",
      failedLogin,
    };
  }

  if (!token) {
    return fail(login.errorSessionExpired);
  }

  let accounts: unknown = null;
  try {
    const listAccountResult = await callSgbApi({
      method: "GET",
      host: "sso",
      path: "/sso/list-account/v1",
      flavor: SGB_FLAVOR,
      mode: "normal",
      token,
      deviceHeaders,
    });
    accounts = listAccountResult.data;
    token = listAccountResult.newToken ?? token;
  } catch (error) {
    if (error instanceof SgbApiError && error.kind === "session_expired") {
      await clearPendingSgbOtpSession();
      return fail(login.errorSessionExpired);
    }

    // The failed response may still have rotated the token; the old one can
    // already be invalid upstream.
    if (error instanceof SgbApiError && error.newToken) {
      token = error.newToken;
    }

    // Non-fatal — the session is still created without account list data.
    console.error("[client-area-login] list-account call failed", describeError(error));
  }

  await createClientAreaSession({ token, email, accounts }, rememberMe);
  await clearPendingSgbOtpSession();
  redirect(getClientAreaDashboardHref(locale));
}
