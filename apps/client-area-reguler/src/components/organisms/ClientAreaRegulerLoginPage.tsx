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
import { ClientAreaRegulerRecaptchaV2 } from "@/components/molecules/ClientAreaRegulerRecaptchaV2";
import { getMessages, type AppLocale } from "@/locales";
import { getAppDownloadModalCopy } from "@/lib/app-download-modal-copy";
import { getClientAreaAppStoreLinks } from "@/lib/solidGoldAppLinks";

type ClientAreaRegulerLoginPageProps = {
  isRecaptchaEnabled: boolean;
  isRecaptchaRequired: boolean;
  locale: AppLocale;
  recaptchaSiteKey: string;
  sessionExpiredMessage?: string;
};

const INITIAL_STATE: ClientAreaLoginState = {
  status: "idle",
  message: "",
};

export function ClientAreaRegulerLoginPage({
  isRecaptchaEnabled,
  isRecaptchaRequired,
  locale,
  recaptchaSiteKey,
  sessionExpiredMessage,
}: ClientAreaRegulerLoginPageProps) {
  const { appPromoSection: appPromoMessages, clientArea } = getMessages(locale);
  const login = clientArea.login;
  const otpMessages = clientArea.otp;
  const { googlePlayLink, appStoreLink } = getClientAreaAppStoreLinks(locale);
  const downloadModalCopy = getAppDownloadModalCopy(locale);
  // Bumped after every attempt: a reCAPTCHA token works only once, so the widget
  // is remounted to give the next attempt a fresh checkbox.
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const loginAction = useCallback(
    async (prevState: ClientAreaLoginState, formData: FormData) => {
      if (isRecaptchaRequired && !isRecaptchaEnabled) {
        return {
          status: "error" as const,
          message: login.errorCaptchaConfiguration,
        };
      }

      if (!isRecaptchaEnabled) {
        return submitClientAreaLogin(prevState, formData);
      }

      // The v2 checkbox sits inside the form and puts its token in this field.
      const token = String(formData.get("g-recaptcha-response") ?? "").trim();

      if (!token) {
        return {
          status: "error" as const,
          message: login.errorCaptchaRequired,
        };
      }

      try {
        return await submitClientAreaLogin(prevState, formData);
      } finally {
        setCaptchaResetKey((key) => key + 1);
      }
    },
    [
      isRecaptchaEnabled,
      isRecaptchaRequired,
      login.errorCaptchaConfiguration,
      login.errorCaptchaRequired,
    ],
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
    // The earlier token was spent on the login that led to the OTP step.
    setCaptchaResetKey((key) => key + 1);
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
              captcha={
                isRecaptchaEnabled ? (
                  <ClientAreaRegulerRecaptchaV2
                    key={captchaResetKey}
                    siteKey={recaptchaSiteKey}
                  />
                ) : null
              }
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
