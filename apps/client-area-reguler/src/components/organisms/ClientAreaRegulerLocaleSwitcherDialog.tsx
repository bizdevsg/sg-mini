"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { ClientAreaRegulerLocaleOptionLink } from "@/components/molecules/ClientAreaRegulerLocaleOptionLink";
import type { AppLocale } from "@/locales";

export type LocaleSwitcherOption = {
  alt: string;
  href: string;
  iconSrc: string;
  value: AppLocale;
};

type ClientAreaRegulerLocaleSwitcherDialogProps = {
  activeLabel: string;
  currentLocale: AppLocale;
  closeLabel: string;
  dialogId: string;
  isOpen: boolean;
  onClose: () => void;
  options: LocaleSwitcherOption[];
  title: string;
};

export function ClientAreaRegulerLocaleSwitcherDialog({
  activeLabel,
  closeLabel,
  currentLocale,
  dialogId,
  isOpen,
  onClose,
  options,
  title,
}: ClientAreaRegulerLocaleSwitcherDialogProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return createPortal(
    <div
      id={dialogId}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed inset-0 z-[90] transition-[opacity,visibility] duration-300 ease-out motion-reduce:transition-none ${
        isOpen
          ? "visible opacity-100"
          : "pointer-events-none invisible opacity-0"
      }`}
    >
      <button
        type="button"
        aria-label={title}
        onClick={onClose}
        className="absolute inset-0 bg-black/72 backdrop-blur-md"
      />

      <div className="relative flex min-h-screen items-center justify-center p-4">
        <div
          className={`w-full max-w-sm rounded-[28px] border border-white/10 bg-[rgba(12,12,12,0.96)] p-4 shadow-[0_30px_90px_rgba(0,0,0,0.56)] backdrop-blur-xl transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none sm:p-5 ${
            isOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-95 opacity-0"
          }`}
        >
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/8 pb-4">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-yellow-500/90">
              {title}
            </p>

            <button
              type="button"
              aria-label={closeLabel}
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition-colors duration-200 hover:bg-white/10 hover:text-white"
            >
              <span className="text-lg leading-none">x</span>
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {options.map((option) => (
              <ClientAreaRegulerLocaleOptionLink
                key={option.value}
                activeLabel={activeLabel}
                href={option.href}
                iconAlt={option.alt}
                iconSrc={option.iconSrc}
                isActive={option.value === currentLocale}
                localeCode={option.value}
                onClick={onClose}
                title={option.alt}
              />
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
