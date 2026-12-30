type Enterprise = {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
};

const TIMEOUT_MS = 10_000;

function getEnterprise() {
  return (window as { grecaptcha?: { enterprise?: Enterprise } }).grecaptcha
    ?.enterprise;
}

function loadScript(siteKey: string) {
  return new Promise<void>((resolve, reject) => {
    if (getEnterprise()) return resolve();

    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${encodeURIComponent(siteKey)}`;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("reCAPTCHA script failed to load"));
    };
    document.head.append(script);
  });
}

/**
 * A fresh single-use login token (valid for 2 minutes). Returns "" when it
 * cannot be made; the server then asks for an OTP instead.
 */
export async function createLoginCaptchaToken(siteKey: string) {
  const token = (async () => {
    await loadScript(siteKey);
    const enterprise = getEnterprise();

    if (!enterprise) return "";

    await new Promise<void>((resolve) => enterprise.ready(resolve));

    return enterprise.execute(siteKey, { action: "login" });
  })().catch(() => "");

  return Promise.race([
    token,
    new Promise<string>((resolve) => setTimeout(() => resolve(""), TIMEOUT_MS)),
  ]);
}
