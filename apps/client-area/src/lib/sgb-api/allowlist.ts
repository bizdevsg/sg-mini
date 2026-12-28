import "server-only";

import type { SgbHostKind } from "./hosts";

/**
 * Hard allowlist of third-party endpoints the Client Area BFF is permitted to
 * call. This mirrors the "Endpoint yang dipakai (allowlist)" table in
 * prompt_integrasi_api_client_area-new.md — nothing else may be requested,
 * because the SSO token has full account access (no read-only scope exists).
 *
 * Every request MUST go through assertAllowedSgbRequest() before it is sent.
 * Do not add entries here for transaction/mutation endpoints (buy/sell,
 * deposit/withdrawal submit, profile update, registration, eKYC, REGOL
 * Legacy, etc.) — those are explicitly out of scope for this view-only portal.
 *
 * Approved exceptions (Client Area referral program, /api/v1/ca/*):
 *   - uploadcustomertax  (optional NPWP photo upload)
 *   - get/rekening       (read-only; the customer's bank accounts)
 *   - submit/referral    (enter an upline referral account)
 *   - request/referral   (apply to share referral codes; pending admin approval)
 */
export type SgbMethod = "GET" | "POST" | "PUT";

type AllowlistEntry = {
  method: SgbMethod;
  host: SgbHostKind;
  pattern: RegExp;
  description: string;
};

const ALLOWLIST: readonly AllowlistEntry[] = [
  {
    method: "POST",
    host: "sso",
    pattern: /^\/sso\/login\/v1$/,
    description: "Login (SSO)",
  },
  {
    method: "POST",
    host: "sso",
    pattern: /^\/sso\/login\/v2$/,
    description: "Login (SSO)",
  },
  {
    method: "GET",
    host: "sso",
    pattern: /^\/client\/account-otp$/,
    description: "Ambil nomor akun tujuan OTP",
  },
  {
    method: "POST",
    host: "sso",
    pattern: /^\/client\/send-otp$/,
    description: "Kirim OTP",
  },
  {
    method: "POST",
    host: "sso",
    pattern: /^\/client\/verify-otp$/,
    description: "Verifikasi OTP",
  },
  {
    method: "POST",
    host: "sso",
    pattern: /^\/sso\/webview-login\/exchange$/,
    description: "Tukar kode WebView dari aplikasi mobile menjadi token web",
  },
  {
    method: "POST",
    host: "sso",
    pattern: /^\/sso\/logout\/v1$/,
    description: "Logout (SSO)",
  },
  {
    method: "GET",
    host: "sso",
    pattern: /^\/sso\/list-account\/v1$/,
    description: "Daftar akun trading (Demo/Real)",
  },
  {
    method: "GET",
    host: "trading",
    pattern: /^\/etrade\/accountsummary$/,
    description: "Kartu akun (Beranda)",
  },
  {
    method: "GET",
    host: "trading",
    pattern: /^\/etrade\/newmarket$/,
    description:
      "Posisi terbuka — GET saja. POST ke path yang sama adalah endpoint transaksi dan TIDAK diizinkan.",
  },
  {
    method: "GET",
    host: "trading",
    pattern: /^\/etrade\/tradehistory\/\d+\/\d+$/,
    description: "Riwayat trading (paginated: /tradehistory/{limit}/{page})",
  },
  {
    method: "GET",
    host: "trading",
    pattern: /^\/etrade\/show_orderhistory$/,
    description: "Riwayat order (opsional, bila dibutuhkan)",
  },
  {
    method: "GET",
    host: "trading",
    pattern: /^\/etrade\/dailystatement$/,
    description: "Daily statement",
  },
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/getcustomerfullinfo$/,
    description: "Profil nasabah lengkap",
  },
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/getcustomerphoto$/,
    description: "Foto profil (raw image)",
  },
  // Read-only lookups added for the profile discovery (fase 5): they may reveal
  // basic customer data (e.g. the real name) for accounts whose registration is
  // unfinished, where getcustomerfullinfo is refused. Only reachable through
  // the dev-only `?raw=1&probe=` option of /api/client-area/profile.
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/getsteps$/,
    description: "Progress step registrasi (baca)",
  },
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/getcustomerinfo$/,
    description: "Info dasar nasabah, varian body JSON (baca)",
  },
  {
    method: "GET",
    host: "register",
    pattern: /^\/api\/getcustomerbasicinfo$/,
    description: "Info dasar nasabah (baca)",
  },
  // Client Area referral program (approved exceptions, see the header comment).
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/v1\/ca\/uploadcustomertax$/,
    description: "Upload foto NPWP (multipart, opsional)",
  },
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/v1\/ca\/get\/rekening$/,
    description: "Daftar rekening bank nasabah (baca)",
  },
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/v1\/ca\/submit\/referral$/,
    description: "Kirim kode referral upline",
  },
  {
    method: "POST",
    host: "register",
    pattern: /^\/api\/v1\/ca\/request\/referral$/,
    description: "Ajukan akun untuk membagikan kode referral (menunggu persetujuan admin)",
  },
];

export class SgbAllowlistViolationError extends Error {
  constructor(method: SgbMethod, host: SgbHostKind, path: string) {
    super(
      `Blocked non-allowlisted SGB request: ${method} ${host}:${path}. ` +
        "See apps/client-area/src/lib/sgb-api/allowlist.ts.",
    );
    this.name = "SgbAllowlistViolationError";
  }
}

export function assertAllowedSgbRequest(
  method: SgbMethod,
  host: SgbHostKind,
  path: string,
): void {
  const isAllowed = ALLOWLIST.some(
    (entry) =>
      entry.method === method && entry.host === host && entry.pattern.test(path),
  );

  if (!isAllowed) {
    throw new SgbAllowlistViolationError(method, host, path);
  }
}
