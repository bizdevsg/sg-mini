"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { ClientAreaTradePilotActionButton } from "@/components/atoms/ClientAreaTradePilotActionButton";
import { ClientAreaReferralAccountSelect } from "@/components/molecules/ClientAreaReferralAccountSelect";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import type { ReferralAccountsState } from "@/hooks/useReferralAccounts";
import {
  uploadReferralNpwp,
  type ReferralClientErrorCode,
  type ReferralPageCopy,
} from "@/lib/client-area-referral.client";
import {
  REFERRAL_NPWP_ACCEPT,
  validateReferralNpwpFile,
} from "@/lib/client-area-referral.shared";
import type { AppLocale } from "@/locales";

type ClientAreaReferralUploadStepProps = {
  locale: AppLocale;
  copy: ReferralPageCopy;
  accounts: ReferralAccountsState & { reload: () => void };
  /** The chosen live account (already auto-selected when there is only one). */
  account: string;
  onAccountChange: (account: string) => void;
  /** Moves on to the bank step (after a successful upload, or when skipping). */
  onAdvance: () => void;
  /** Reported upward so the step ring can show progress. */
  onFileChange: (hasFile: boolean) => void;
};

export function ClientAreaReferralUploadStep({
  locale,
  copy,
  accounts,
  account,
  onAccountChange,
  onAdvance,
  onFileChange,
}: ClientAreaReferralUploadStepProps) {
  const registration = copy.registration;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errorCode, setErrorCode] = useState<ReferralClientErrorCode | null>(
    null,
  );
  // What was already sent, so going back and forward does not upload twice.
  const [uploaded, setUploaded] = useState<{ account: string; file: File } | null>(
    null,
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function updateFile(next: File | null) {
    setFile(next);
    setPreviewUrl(next ? URL.createObjectURL(next) : "");
    onFileChange(next !== null);
  }

  function handleSelect(selected: File | null) {
    // Clear the input so picking the same file again still fires onChange.
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (!selected) return;

    const problem = validateReferralNpwpFile({
      size: selected.size,
      type: selected.type,
    });

    if (problem) {
      updateFile(null);
      setErrorCode(problem);
      return;
    }

    setErrorCode(null);
    updateFile(selected);
  }

  async function handleNext() {
    if (!account || inFlight.current) return;

    // The photo is optional: continuing without one just moves on.
    if (!file) {
      onAdvance();
      return;
    }

    if (uploaded && uploaded.file === file && uploaded.account === account) {
      onAdvance();
      return;
    }

    inFlight.current = true;
    setUploading(true);
    setErrorCode(null);

    const result = await uploadReferralNpwp(account, file);

    inFlight.current = false;
    setUploading(false);

    if (result.ok) {
      setUploaded({ account, file });
      onAdvance();
      return;
    }

    // The file stays selected so the customer can retry or skip.
    setErrorCode(result.code);
  }

  const noLiveAccount =
    accounts.status === "ready" && accounts.accounts.length === 0;

  return (
    <div className="space-y-3 sm:space-y-5">
      <section className="space-y-3">
        <h1 className="text-xl font-bold text-yellow-400 sm:text-2xl">
          {registration.title}{" "}
          <span className="text-xs font-normal text-white">
            {registration.subtitle}
          </span>
        </h1>
        <div className="grid gap-3 rounded-2xl bg-zinc-900 p-3 sm:grid-cols-2">
          {[true, false].map((valid) => (
            <div
              key={String(valid)}
              className={`flex items-center gap-4 rounded-xl p-3 sm:p-4 ${valid ? "bg-emerald-50" : "bg-rose-50"}`}
            >
              <div
                aria-hidden="true"
                className="flex aspect-[1.35] w-2/5 max-w-[180px] shrink-0 items-center justify-center rounded-xl border-4 border-yellow-400 bg-zinc-200 p-2"
              >
                <div
                  className={`flex aspect-[1.6] w-full flex-col justify-between rounded-md bg-gradient-to-br from-white via-zinc-300 to-yellow-400 p-2 shadow-md ${valid ? "" : "rotate-6 blur-[2px]"}`}
                >
                  <span className="text-xs font-bold text-zinc-800">NPWP</span>
                  <span className="h-1.5 w-3/4 rounded bg-zinc-500" />
                  <span className="h-1.5 w-1/2 rounded bg-zinc-400" />
                </div>
              </div>
              <span className="font-bold text-zinc-950 sm:text-lg">
                <span
                  aria-hidden="true"
                  className={
                    valid ? "mr-2 text-emerald-600" : "mr-2 text-red-700"
                  }
                >
                  {valid ? "✓" : "✕"}
                </span>
                {valid ? registration.correct : registration.incorrect}
              </span>
            </div>
          ))}
        </div>
        <ul className="list-disc space-y-2 pl-6 text-sm text-zinc-200 sm:text-base">
          {registration.instructions.map((instruction) => (
            <li key={instruction}>{instruction}</li>
          ))}
        </ul>
      </section>

      {accounts.status === "loading" ? (
        <p className="text-sm text-zinc-300" role="status">
          {registration.account.loading}
        </p>
      ) : null}

      {accounts.status === "error" ? (
        <div className="space-y-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <p className="text-sm text-red-200" role="alert">
            {registration.account.loadError}
          </p>
          <button
            type="button"
            onClick={accounts.reload}
            className="text-sm font-semibold text-yellow-400 underline underline-offset-4"
          >
            {registration.account.retry}
          </button>
        </div>
      ) : null}

      {noLiveAccount ? (
        <div className="space-y-2 rounded-2xl border border-yellow-500/30 bg-yellow-400/10 p-5">
          <p className="font-semibold text-yellow-100" role="status">
            {registration.account.noLiveTitle}
          </p>
          <p className="text-sm text-yellow-100/90">
            {registration.account.noLiveDescription}
          </p>
          <Link
            href={resolveLocalizedHref(locale, "/contact-us")}
            className="inline-block text-sm font-semibold text-yellow-400 underline underline-offset-4"
          >
            {copy.contactLabel}
          </Link>
        </div>
      ) : null}

      {accounts.status === "ready" && !noLiveAccount ? (
        <>
          {/* With a single live account it is selected automatically, so there is nothing to pick. */}
          {accounts.accounts.length > 1 ? (
            <div className="max-w-sm">
              <ClientAreaReferralAccountSelect
                id="referral-upload-account"
                label={registration.account.label}
                placeholder={registration.account.placeholder}
                accounts={accounts.accounts}
                value={account}
                disabled={uploading}
                onChange={onAccountChange}
              />
            </div>
          ) : null}

          <div
            className={
              file
                ? "rounded-2xl border border-white/10 bg-zinc-900 p-4 text-zinc-100"
                : "flex min-h-48 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-yellow-400 bg-zinc-800/50 p-6 text-center text-zinc-100"
            }
          >
            {!file ? (
              <>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer rounded-xl bg-zinc-800 px-8 py-3 font-bold text-white hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-500"
                >
                  <span aria-hidden="true" className="mr-2 text-xl">
                    +
                  </span>
                  {registration.upload}
                </button>
                <p className="text-xs text-zinc-400">
                  {registration.fileRequirements}
                </p>
              </>
            ) : null}
            <input
              ref={fileInputRef}
              id="referral-npwp-upload"
              aria-label={registration.upload}
              tabIndex={-1}
              type="file"
              accept={REFERRAL_NPWP_ACCEPT}
              className="sr-only"
              onChange={(event) =>
                handleSelect(event.target.files?.[0] ?? null)
              }
            />
            {file ? (
              <div className="flex w-full items-center gap-3 text-left">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt={registration.previewAlt}
                    width={56}
                    height={56}
                    unoptimized
                    className="h-14 w-14 shrink-0 rounded-lg bg-zinc-800 object-contain"
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-zinc-400" role="status">
                    {registration.selected}
                  </p>
                  <p
                    className="truncate text-sm font-medium text-white"
                    title={file.name}
                  >
                    {file.name}
                  </p>
                  <div className="mt-2 flex gap-4 text-xs font-semibold">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="text-yellow-400 hover:text-yellow-300"
                    >
                      {registration.replace}
                    </button>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => {
                        updateFile(null);
                        setErrorCode(null);
                      }}
                      className="text-zinc-400 hover:text-white"
                    >
                      {registration.remove}
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {errorCode ? (
            <p
              className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200"
              role="alert"
            >
              {copy.errors[errorCode]}
            </p>
          ) : null}

          <div className="max-w-sm space-y-3">
            <ClientAreaTradePilotActionButton
              disabled={!account || uploading}
              icon={null}
              onClick={() => void handleNext()}
              variant="primary"
            >
              {uploading ? registration.uploading : registration.next}
            </ClientAreaTradePilotActionButton>
          </div>
        </>
      ) : null}
    </div>
  );
}
