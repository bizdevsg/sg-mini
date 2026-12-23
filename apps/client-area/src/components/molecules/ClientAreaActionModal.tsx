"use client";

import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";

import { resolveLocalizedHref } from "@/components/organisms/client-area.shared";
import type {
  ActionId,
  DashboardCopy,
} from "@/components/organisms/client-area.types";
import {
  getModalAnimationClasses,
  MODAL_ANIMATION_DURATION_MS,
} from "@/hooks/useModalPresence";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaActionModalProps = {
  actionId: ActionId;
  copy: DashboardCopy;
  locale: AppLocale;
  onClose: () => void;
};

function renderActionModalContent(
  actionId: ActionId,
  copy: DashboardCopy,
  locale: AppLocale,
) {
  const actionCopy = getMessages(locale).clientArea.quickActionModal;
  const productHref = resolveLocalizedHref(locale, "/produk/prime");
  const educationHref = resolveLocalizedHref(locale, "/education/cara-memulai");
  const contactHref = resolveLocalizedHref(locale, "/contact-us");

  if (actionId === "products") {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/10 text-3xl text-yellow-500">
            <FontAwesomeIcon icon={["fas", "box-open"]} />
          </div>
          <h3 className="text-lg font-bold text-zinc-100">
            {copy.modalTitles[actionId]}
          </h3>
          <p className="mt-2 text-xs text-zinc-400">
            {copy.modalDescriptions[actionId]}
          </p>
        </div>

        <div className="grid gap-3">
          <Link
            href={productHref}
            className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-3 text-sm text-zinc-200 transition hover:border-yellow-500/30"
          >
            <p className="font-bold text-yellow-500">Loco London Gold</p>
            <p className="mt-1 text-xs text-zinc-400">
              {actionCopy.goldDescription}
            </p>
          </Link>
          <Link
            href={productHref}
            className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-3 text-sm text-zinc-200 transition hover:border-yellow-500/30"
          >
            <p className="font-bold text-amber-500">Crude Olein</p>
            <p className="mt-1 text-xs text-zinc-400">
              {actionCopy.crudeOleinDescription}
            </p>
          </Link>
        </div>
      </div>
    );
  }

  if (actionId === "education") {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/10 text-3xl text-yellow-500">
            <FontAwesomeIcon icon={["fas", "graduation-cap"]} />
          </div>
          <h3 className="text-lg font-bold text-zinc-100">
            {copy.modalTitles[actionId]}
          </h3>
          <p className="mt-2 text-xs text-zinc-400">
            {copy.modalDescriptions[actionId]}
          </p>
        </div>

        <div className="grid gap-3">
          <Link
            href={educationHref}
            className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-3 text-sm text-zinc-200 transition hover:border-yellow-500/30"
          >
            <p className="font-bold">1. {actionCopy.futuresIntroTitle}</p>
            <p className="mt-1 text-xs text-zinc-500">{actionCopy.futuresIntroReadingTime}</p>
          </Link>
          <Link
            href={educationHref}
            className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-3 text-sm text-zinc-200 transition hover:border-yellow-500/30"
          >
            <p className="font-bold">2. {actionCopy.candlestickTitle}</p>
            <p className="mt-1 text-xs text-zinc-500">{actionCopy.candlestickReadingTime}</p>
          </Link>
        </div>
      </div>
    );
  }

  if (actionId === "temporary") {
    const transactionHref = resolveLocalizedHref(
      locale,
      "/client-area/market#transactions",
    );
    const transactionLabels =
      getMessages(locale).clientArea.transactionActionModal;

    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/10 text-3xl text-yellow-500">
          <FontAwesomeIcon icon={["fas", "wave-square"]} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-zinc-100">
            {copy.modalTitles[actionId]}
          </h3>
          <p className="mt-2 text-xs text-zinc-400">
            {copy.modalDescriptions[actionId]}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-700 bg-zinc-800/60 p-4 text-left">
          <span className="block text-[10px] uppercase text-zinc-500">
            {transactionLabels.summaryLabel}
          </span>
          <span className="mt-1 block text-sm font-bold text-zinc-200">
            {transactionLabels.summaryTitle}
          </span>
          <Link
            href={transactionHref}
            className="mt-3 inline-flex rounded-full border border-yellow-500/30 bg-yellow-500/10 px-3 py-1 text-[10px] font-bold text-yellow-500 transition hover:border-yellow-400/40 hover:bg-yellow-500/20"
          >
            {transactionLabels.summaryStatus}
          </Link>
        </div>

        <Link
          href={transactionHref}
          className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 px-4 py-3 text-sm font-bold text-black transition hover:from-yellow-400 hover:to-amber-500"
        >
          {transactionLabels.cta}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
            actionId === "deposit"
              ? "bg-emerald-500/10 text-emerald-500"
              : "bg-rose-500/10 text-rose-500"
          }`}
        >
          <FontAwesomeIcon
            icon={
              actionId === "deposit"
                ? ["fas", "circle-down"]
                : ["fas", "arrow-up-from-bracket"]
            }
          />
        </div>
        <h3 className="text-lg font-bold text-zinc-100">
          {copy.modalTitles[actionId]}
        </h3>
        <p className="mt-2 text-xs text-zinc-400">
          {copy.modalDescriptions[actionId]}
        </p>
      </div>

      <div className="rounded-xl border border-zinc-700 bg-zinc-800/50 p-4 text-sm text-zinc-200">
        <p className="font-semibold">
          {actionId === "deposit"
            ? actionCopy.depositNotice
            : actionCopy.withdrawalNotice}
        </p>
        <p className="mt-2 text-xs text-zinc-400">
          {actionCopy.processNotice}
        </p>
      </div>

      <Link
        href={contactHref}
        className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 px-4 py-3 text-sm font-bold text-black transition hover:from-yellow-400 hover:to-amber-500"
      >
        {actionCopy.contactSupport}
      </Link>
    </div>
  );
}

export function ClientAreaActionModal({
  actionId,
  copy,
  locale,
  onClose,
}: ClientAreaActionModalProps) {
  const [isClosing, setIsClosing] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const animation = getModalAnimationClasses(isClosing);

  useEffect(
    () => () => {
      if (closeTimeoutRef.current !== null) {
        window.clearTimeout(closeTimeoutRef.current);
      }
    },
    [],
  );

  // The parent unmounts this modal as soon as onClose runs, so play the closing
  // animation first and only then hand control back.
  const handleClose = () => {
    if (closeTimeoutRef.current !== null) {
      return;
    }

    setIsClosing(true);
    closeTimeoutRef.current = window.setTimeout(
      onClose,
      MODAL_ANIMATION_DURATION_MS,
    );
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md ${animation.overlay}`}
    >
      <div
        className={`relative w-full max-w-md overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl ${animation.panel}`}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 text-zinc-400 transition hover:text-white"
        >
          <FontAwesomeIcon icon={["fas", "xmark"]} className="text-lg" />
        </button>
        {renderActionModalContent(actionId, copy, locale)}
      </div>
    </div>
  );
}
