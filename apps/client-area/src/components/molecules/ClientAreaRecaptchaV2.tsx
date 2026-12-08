"use client";

import Script from "next/script";
import { useCallback, useRef } from "react";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      render: (
        container: HTMLElement,
        parameters: { sitekey: string; theme?: "light" | "dark" },
      ) => number;
    };
  }
}

type ClientAreaRecaptchaV2Props = {
  siteKey: string;
};

const RECAPTCHA_TIMEOUT_PATTERN = /^(reCAPTCHA )?Timeout\b/i;

let isTimeoutRejectionFilterInstalled = false;

/**
 * Google's api.js rejects a promise with "reCAPTCHA Timeout" when a widget is
 * torn down while it is still talking to its iframe — which is exactly what
 * happens when the widget is remounted for a fresh token or the page navigates
 * away after a successful login. The rejection arrives after unmount and is
 * harmless, but surfaces as a Runtime Error overlay, so it is swallowed here.
 * Installed once and kept for the page lifetime because it fires post-unmount.
 */
function installRecaptchaTimeoutRejectionFilter() {
  if (isTimeoutRejectionFilterInstalled || typeof window === "undefined") {
    return;
  }

  isTimeoutRejectionFilterInstalled = true;
  window.addEventListener("unhandledrejection", (event) => {
    const reason: unknown = event.reason;
    const message =
      typeof reason === "string"
        ? reason
        : reason instanceof Error
          ? reason.message
          : "";

    if (RECAPTCHA_TIMEOUT_PATTERN.test(message)) {
      event.preventDefault();
    }
  });
}

/**
 * reCAPTCHA v2 checkbox. Rendered INSIDE the login <form>: Google adds a
 * `g-recaptcha-response` field next to the widget, so the token travels with the
 * form data to the server action, which forwards it to SGB as `token_captcha`.
 * A token works once — the parent remounts this component (new `key`) after each
 * attempt to get a fresh widget.
 */
export function ClientAreaRecaptchaV2({ siteKey }: ClientAreaRecaptchaV2Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Runs on every mount (Script `onReady`), also when api.js is already loaded.
  const renderWidget = useCallback(() => {
    installRecaptchaTimeoutRejectionFilter();

    const container = containerRef.current;
    const recaptcha = window.grecaptcha;

    if (!container || !recaptcha) {
      return;
    }

    recaptcha.ready(() => {
      // Guard against a second render into the same container (React strict mode).
      if (container.childElementCount === 0) {
        recaptcha.render(container, { sitekey: siteKey, theme: "dark" });
      }
    });
  }, [siteKey]);

  return (
    <>
      <Script
        src="https://www.google.com/recaptcha/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={renderWidget}
      />
      {/*
        Widget reCAPTCHA v2 lebarnya fixed 304px. Di layar sempit kartu login hanya
        punya < 304px konten, jadi widget diskala turun (lebar kartu = viewport - 82px).
      */}
      <div className="w-full min-w-0 overflow-hidden max-[385px]:h-[4.2rem] max-[339px]:h-[3.8rem]">
        <div
          ref={containerRef}
          className="min-h-[4.875rem] origin-top-left max-[385px]:scale-[0.84] max-[339px]:scale-[0.77]"
        />
      </div>
    </>
  );
}
