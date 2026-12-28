"use client";

import { useActionState, useCallback, useEffect, useState } from "react";

import {
  submitClientAreaLogin,
  type ClientAreaLoginState,
} from "@/app/actions/clientAreaLogin";
import { ClientAreaRegulerSectionContainer } from "@/components/atoms/ClientAreaRegulerSectionContainer";
import { ClientAreaRegulerAppDownloadModal } from "@/components/molecules/ClientAreaRegulerAppDownloadModal";
import { ClientAreaRegulerLoginErrorModal } from "@/components/molecules/ClientAreaRegulerLoginErrorModal";
import { ClientAreaRegulerLoginFormPanel } from "@/components/molecules/ClientAreaRegulerLoginFormPanel";
import { ClientAreaRegulerLoginVisualPanel } from "@/components/molecules/ClientAreaRegulerLoginVisualPanel";
import { ClientAreaRegulerOtpFormPanel } from "@/components/molecules/ClientAreaRegulerOtpFormPanel";
import { LOGIN_CAPTCHA_FAILED_THRESHOLD } from "@/lib/client-area-login.shared";
import { createLoginCaptchaToken } from "@/lib/recaptcha-enterprise.client";
import { getMessages, type AppLocale } from "@/locales";
import { getAppDownloadModalCopy } from "@/lib/app-download-modal-copy";
import { getClientAreaAppStoreLinks } from "@/lib/solidGoldAppLinks";

type ClientAreaRegulerLoginPageProps = {
  locale: AppLocale;
  recaptchaSiteKey: string;
  sessionExpiredMessage?: string;
};

const INITIAL_STATE: ClientAreaLoginState = {
  status: "idle",
  message: "",
  failedLogin: 0,
};

export function ClientAreaRegulerLoginPage({
  locale,
  recaptchaSiteKey,
  sessionExpiredMessage,
}: ClientAreaRegulerLoginPageProps) {
  const { appPromoSection: appPromoMessages, clientArea } = getMessages(locale);
  const login = clientArea.login;
  const otpMessages = clientArea.otp;
  const { googlePlayLink, appStoreLink } = getClientAreaAppStoreLinks(locale);
  const downloadModalCopy = getAppDownloadModalCopy(locale);
  const loginAction = useCallback(
    async (prevState: ClientAreaLoginState, formData: FormData) => {
      // Single-use token, so it is made right before the request.
      formData.set(
        "token_captcha",
        prevState.failedLogin > LOGIN_CAPTCHA_FAILED_THRESHOLD
          ? await createLoginCaptchaToken(recaptchaSiteKey)
          : "",
      );

      return submitClientAreaLogin(prevState, formData);
    },
    [recaptchaSiteKey],
  );
  const [state, formAction, pending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(
    Boolean(sessionExpiredMessage),
  );
  const isSessionExpired = !state.message && Boolean(sessionExpiredMessage);
  const errorModalCopy = {
    title: isSessionExpired ? login.sessionExpiredTitle : login.errorModalTitle,
    closeLabel: login.retryLabel,
  };

  // ── OTP state ──────────────────────────────────────────────────────

  const [otpMode, setOtpMode] = useState(false);

  useEffect(() => {
    if (state.status === "otp_required") {
      setOtpMode(true);
      return;
    }

    if (state.status === "error") {
      setIsErrorModalOpen(true);
    }
  }, [state]);

  function handleBackToLogin() {
    setOtpMode(false);
  }

  return (
    <div
      className="relative flex min-h-0 flex-1 overflow-hidden bg-black bg-top bg-cover bg-no-repeat"
      style={{
        backgroundImage:
          "url('/assets/Banner Paten Web Solid New-Figma-4.webp')",
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-linear-to-t from-black via-black/50 to-transparent" />

      <ClientAreaRegulerSectionContainer className="relative flex w-full max-w-8xl flex-1 items-center overflow-visible py-6 sm:py-8 lg:!pl-8 lg:!pr-12 xl:py-10 xl:!pl-6 xl:!pr-20 2xl:!pl-8 2xl:!pr-24">
        {/* VISUAL — BELAKANG */}
        <div className="absolute inset-y-0 left-[26rem] right-12 z-10 hidden xl:block 2xl:left-[28rem] 2xl:right-16">
          <ClientAreaRegulerLoginVisualPanel />
        </div>

        {/* FORM — DEPAN */}
        <div className="relative z-20 flex w-full items-center justify-start">
          {otpMode ? (
            <ClientAreaRegulerOtpFormPanel
              locale={locale}
              otp={otpMessages}
              onBackToLogin={handleBackToLogin}
            />
          ) : (
            <ClientAreaRegulerLoginFormPanel
              locale={locale}
              login={login}
              pending={pending}
              showPassword={showPassword}
              formAction={formAction}
              onTogglePassword={() => setShowPassword((value) => !value)}
              onOpenDownloadModal={() => setIsDownloadModalOpen(true)}
            />
          )}
        </div>
      </ClientAreaRegulerSectionContainer>

      <ClientAreaRegulerAppDownloadModal
        isOpen={isDownloadModalOpen}
        locale={locale}
        title={downloadModalCopy.title}
        subtitle={downloadModalCopy.subtitle}
        description={downloadModalCopy.description}
        closeLabel={downloadModalCopy.closeLabel}
        googlePlayLink={googlePlayLink}
        googlePlayAlt={appPromoMessages.googlePlayAlt}
        appStoreLink={appStoreLink}
        appStoreAlt={appPromoMessages.appStoreAlt}
        onClose={() => setIsDownloadModalOpen(false)}
      />

      <ClientAreaRegulerLoginErrorModal
        isOpen={isErrorModalOpen}
        title={errorModalCopy.title}
        message={state.message || sessionExpiredMessage || ""}
        closeLabel={errorModalCopy.closeLabel}
        onClose={() => setIsErrorModalOpen(false)}
      />
    </div>
  );
}
