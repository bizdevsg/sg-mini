"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getMessages, type AppLocale } from "@/locales";
import { REFERRAL_AGREEMENT_DRAFT } from "@/locales/shared/referral-agreement";
import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import { ClientAreaTradePilotActionButton } from "@/components/atoms/ClientAreaTradePilotActionButton";
import { ChevronDown, CornerUpLeft } from "lucide-react";

const BANKS = [
  { name: "Bank BCA", icon: "/assets/icon-bank/logo bank bca-01.webp" },
  {
    name: "Bank Mandiri",
    icon: "/assets/icon-bank/Bank_Mandiri_logo_2016.svg.webp",
  },
  {
    name: "Bank BNI",
    icon: "/assets/icon-bank/Bank_Negara_Indonesia_logo_(2004)_(cropped).svg.webp",
  },
  { name: "Bank CIMB Niaga", icon: "/assets/icon-bank/1023.KL-a086521a.webp" },
  {
    name: "Bank Artha Graha International",
    icon: "/assets/icon-bank/Bank_Artha_Graha_Internasional-2 1.webp",
  },
  { name: "Bank BRI", icon: "/assets/icon-bank/BRI_2025 1.webp" },
];

const AGREEMENT_HEADINGS = new Set([
  "1. Ruang lingkup",
  "Skema dan Komisi",
  "Hal-hal Yang Tidak Diperbolehkan",
  "Batasan Tanggung Jawab, Penangguhan, Penonaktifan, Penghapusan Akun dan Pengakhiran",
  "Kerahasiaan dan Perlindungan Data Pribadi",
  "Pernyataan Sesuai Peraturan Badan Pengawas Perdagangan Berjangka Komoditi",
  "Pembaharuan Ketentuan",
  "Hukum Yang Berlaku",
]);

function formatAgreement(text: string) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const items: { heading?: string; number?: string; text?: string }[] = [];
  for (const line of lines) {
    if (AGREEMENT_HEADINGS.has(line)) {
      items.push({ heading: line });
    } else if (/^(?:\d+\.\d+(?:\.\d+)?|\([ivx]+\))$/.test(line)) {
      items.push({ number: line });
    } else {
      const last = items[items.length - 1];
      if (last?.number && !last.text) last.text = line;
      else items.push({ text: line });
    }
  }
  return items;
}

export function ClientAreaReferralRegistration({
  locale,
}: {
  locale: AppLocale;
}) {
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bankDialogRef = useRef<HTMLDialogElement>(null);
  const [bank, setBank] = useState("");
  const [draftBank, setDraftBank] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [step, setStep] = useState(0);
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);
  const { clientArea } = getMessages(locale);
  const copy = clientArea.referralPage.registration;
  // Cincin langkah aktif: setengah lingkaran sebelum syarat langkah itu terpenuhi
  // (file diunggah / bank dipilih), penuh setelahnya.
  const currentStepProgress =
    step === 0 ? (file ? 1 : 0.5) : step === 1 ? (bank ? 1 : 0.5) : 1;

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="flex items-start">
        <Link
          href={resolveLocalizedHref(
            locale,
            "/client-area/account/kode-referal",
          )}
          prefetch={false}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-yellow-500 p-2 text-sm font-semibold text-zinc-300 transition hover:border-yellow-500/40 hover:text-yellow-400"
        >
          <CornerUpLeft className="stroke-3 text-black h-4.5 w-4.5" />
        </Link>

        <div className="w-full max-w-5xl mx-auto space-y-3 sm:space-y-5">
          <ol
            className="grid grid-cols-3 gap-2 w-full"
            aria-label={clientArea.referralPage.title}
          >
            {copy.steps.map((stepLabel, index) => (
              <li
                key={stepLabel}
                className="relative flex flex-col items-center gap-2 text-center text-xs text-zinc-300 sm:text-sm"
                aria-current={index === step ? "step" : undefined}
              >
                {index < 2 && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 top-5 h-0.5 w-full ${index < step ? "bg-yellow-400" : "bg-zinc-600"}`}
                  />
                )}
                <span
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full text-base font-bold ${index < step ? "border-4 border-yellow-400 bg-yellow-400 text-black" : "bg-black text-white"} ${index > step ? "border-4 border-zinc-600" : ""}`}
                >
                  {index === step && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 40 40"
                      className="absolute inset-0 h-full w-full -rotate-90"
                    >
                      <circle
                        cx="20"
                        cy="20"
                        r="18"
                        fill="none"
                        strokeWidth="4"
                        className="stroke-zinc-600"
                      />
                      <circle
                        cx="20"
                        cy="20"
                        r="18"
                        fill="none"
                        strokeWidth="4"
                        pathLength={100}
                        strokeDasharray={100}
                        strokeDashoffset={100 - currentStepProgress * 100}
                        className="stroke-yellow-400 transition-[stroke-dashoffset] duration-500"
                      />
                    </svg>
                  )}
                  <span className="relative">
                    {index < step ? "✓" : index + 1}
                  </span>
                </span>
                <span>{stepLabel}</span>
              </li>
            ))}
          </ol>

          <div hidden={step !== 0} className="space-y-3 sm:space-y-5">
            <section className="space-y-3">
              <h1 className="text-xl font-bold text-yellow-400 sm:text-2xl">
                {copy.title}{" "}
                <span className="text-xs text-white font-normal">
                  {copy.subtitle}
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
                        <span className="text-xs font-bold text-zinc-800">
                          NPWP
                        </span>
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
                      {valid ? copy.correct : copy.incorrect}
                    </span>
                  </div>
                ))}
              </div>
              <ul className="list-disc space-y-2 pl-6 text-sm text-zinc-200 sm:text-base">
                {copy.instructions.map((instruction) => (
                  <li key={instruction}>{instruction}</li>
                ))}
              </ul>
            </section>

            <div
              className={
                file
                  ? "rounded-2xl border border-white/10 bg-zinc-900 p-4 text-zinc-100"
                  : "flex min-h-48 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-yellow-400 bg-zinc-800/50 p-6 text-center text-zinc-100"
              }
            >
              {!file && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer rounded-xl bg-zinc-800 px-8 py-3 font-bold text-white hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-500"
                >
                  <span aria-hidden="true" className="mr-2 text-xl">
                    +
                  </span>
                  {copy.upload}
                </button>
              )}
              <input
                ref={fileInputRef}
                id="referral-npwp-upload"
                aria-label={copy.upload}
                tabIndex={-1}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const selectedFile = event.target.files?.[0] ?? null;
                  setFile(selectedFile);
                  setPreviewUrl(
                    selectedFile ? URL.createObjectURL(selectedFile) : "",
                  );
                }}
              />
              {file && (
                <div className="flex w-full items-center gap-3 text-left">
                  {previewUrl && (
                    <Image
                      src={previewUrl}
                      alt={copy.previewAlt}
                      width={56}
                      height={56}
                      unoptimized
                      className="h-14 w-14 shrink-0 rounded-lg bg-zinc-800 object-contain"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-zinc-400" role="status">
                      {copy.selected}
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
                        onClick={() => fileInputRef.current?.click()}
                        className="text-yellow-400 hover:text-yellow-300"
                      >
                        {copy.replace}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFile(null);
                          setPreviewUrl("");
                          if (fileInputRef.current)
                            fileInputRef.current.value = "";
                        }}
                        className="text-zinc-400 hover:text-white"
                      >
                        {copy.remove}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="max-w-sm space-y-2">
              <ClientAreaTradePilotActionButton
                disabled={!file}
                icon={null}
                onClick={() => setStep(1)}
                variant="primary"
              >
                {copy.next}
              </ClientAreaTradePilotActionButton>
            </div>
          </div>

          <div hidden={step !== 1}>
            <form
              className="space-y-6"
              onSubmit={(event) => {
                event.preventDefault();
                if (bank) setStep(2);
              }}
            >
              <p className="rounded-2xl border border-yellow-500/40 bg-yellow-400/10 p-5 text-sm leading-relaxed text-yellow-100">
                {copy.bank.information}
              </p>
              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-white">
                  {copy.bank.currency} <span className="text-red-400">*</span>
                </legend>
                <div className="flex gap-6 text-sm text-zinc-200">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="currency"
                      value="IDR"
                      defaultChecked
                      className="accent-yellow-400"
                    />{" "}
                    IDR (Rupiah)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="currency"
                      value="USD"
                      className="accent-yellow-400"
                    />{" "}
                    USD
                  </label>
                </div>
              </fieldset>
              <div className="space-y-2">
                <span
                  id="bank-name-label"
                  className="block text-sm font-semibold text-white"
                >
                  {copy.bank.name} <span className="text-red-400">*</span>
                </span>
                <button
                  type="button"
                  aria-labelledby="bank-name-label bank-name-value"
                  onClick={() => {
                    setDraftBank(bank);
                    bankDialogRef.current?.showModal();
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-left text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
                >
                  <span
                    id="bank-name-value"
                    className={`flex items-center gap-3 ${bank ? "" : "text-zinc-400"}`}
                  >
                    {bank && (
                      <Image
                        src={BANKS.find((item) => item.name === bank)!.icon}
                        alt=""
                        width={40}
                        height={24}
                        className="h-6 w-10 shrink-0 object-contain"
                      />
                    )}
                    {bank || copy.bank.select}
                  </span>
                  <span aria-hidden="true">
                    <ChevronDown />
                  </span>
                </button>
                <input type="hidden" name="bank-name" value={bank} />
              </div>
              <dialog
                ref={bankDialogRef}
                aria-labelledby="bank-dialog-title"
                className="m-auto w-[min(92vw,420px)] rounded-3xl border border-white/10 bg-zinc-900 p-5 text-white shadow-2xl backdrop:bg-black/70 sm:p-6"
                onCancel={() => setDraftBank(bank)}
              >
                <h2 id="bank-dialog-title" className="mb-4 text-lg font-bold">
                  {copy.bank.select}
                </h2>
                <fieldset className="space-y-2">
                  <legend className="sr-only">{copy.bank.name}</legend>
                  {BANKS.map(({ name, icon }) => (
                    <label
                      key={name}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${draftBank === name ? "border-yellow-400/70 bg-yellow-400/10" : "border-white/5 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"}`}
                    >
                      <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
                        <Image
                          src={icon}
                          alt=""
                          width={40}
                          height={24}
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span className="flex-1 font-medium">{name}</span>
                      <input
                        type="radio"
                        name="bank-choice"
                        value={name}
                        checked={draftBank === name}
                        onChange={() => setDraftBank(name)}
                        className="h-4 w-4 accent-yellow-400"
                      />
                    </label>
                  ))}
                </fieldset>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftBank(bank);
                      bankDialogRef.current?.close();
                    }}
                    className="rounded-xl bg-zinc-700 px-4 py-2 text-sm font-semibold hover:bg-zinc-600"
                  >
                    {copy.bank.cancel}
                  </button>
                  <button
                    type="button"
                    disabled={!draftBank}
                    onClick={() => {
                      setBank(draftBank);
                      bankDialogRef.current?.close();
                    }}
                    className="rounded-xl bg-yellow-400 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50"
                  >
                    {copy.bank.confirm}
                  </button>
                </div>
              </dialog>
              {[
                { id: "account-number", label: copy.bank.number },
                { id: "account-owner", label: copy.bank.owner },
                {
                  id: "bank-branch",
                  label: copy.bank.branch,
                  placeholder: copy.bank.placeholder,
                },
              ].map((field) => (
                <div key={field.id} className="space-y-2">
                  <label
                    htmlFor={field.id}
                    className="block text-sm font-semibold text-white"
                  >
                    {field.label} <span className="text-red-400">*</span>
                  </label>
                  <input
                    id={field.id}
                    name={field.id}
                    required
                    inputMode={
                      field.id === "account-number" ? "numeric" : undefined
                    }
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-white placeholder:text-zinc-500 focus:border-yellow-400 focus:outline-none"
                  />
                </div>
              ))}
              <div className="flex max-w-sm flex-col gap-3">
                <button
                  type="submit"
                  disabled={!bank}
                  className="w-full rounded-2xl bg-linear-to-b from-yellow-500 to-yellow-600 px-4 py-4 font-bold text-black hover:from-yellow-400 hover:to-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copy.next}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="self-start text-sm text-yellow-400 underline underline-offset-4"
                >
                  {copy.bank.back}
                </button>
              </div>
            </form>
          </div>

          {step === 2 && (
            <section className="space-y-5">
              <h1 className="text-xl font-bold text-white sm:text-2xl">
                {copy.agreementTitle}
              </h1>
              <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
                {copy.agreementIntroduction}
              </p>
              <p
                className="rounded-xl border border-yellow-500/30 bg-yellow-400/10 p-4 text-sm text-yellow-100"
                role="status"
              >
                {copy.agreementUnavailable}
              </p>
              <div className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/80 p-5 text-sm leading-7 text-zinc-300 sm:p-6">
                {formatAgreement(REFERRAL_AGREEMENT_DRAFT).map((item, index) =>
                  item.heading ? (
                    <h2
                      key={index}
                      className="border-b border-white/10 pb-2 pt-3 text-base font-bold text-white first:pt-0"
                    >
                      {item.heading}
                    </h2>
                  ) : item.number ? (
                    <div key={index} className="flex items-start gap-3">
                      <span className="w-12 shrink-0 font-semibold text-yellow-400">
                        {item.number}
                      </span>
                      <p className="min-w-0">{item.text}</p>
                    </div>
                  ) : (
                    <p key={index}>{item.text}</p>
                  ),
                )}
              </div>
              <div className="max-w-sm space-y-3">
                <ClientAreaTradePilotActionButton
                  disabled
                  icon={null}
                  variant="primary"
                >
                  {copy.next}
                </ClientAreaTradePilotActionButton>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-sm text-yellow-400 underline underline-offset-4"
                >
                  {copy.bank.back}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
