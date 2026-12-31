import type { RefObject } from "react";
import Image from "next/image";

import { StoreBadgeLink } from "@/components/atoms/StoreBadgeLink";
import { getClientAreaAppStoreLinks } from "@/lib/solidGoldAppLinks";
import { getMessages, type AppLocale } from "@/locales";

type ReferralPageCopy = ReturnType<
  typeof getMessages
>["clientArea"]["referralPage"];

/** Shown when a demo-only customer tries to register for the referral program. */
export function ClientAreaReferralLiveAccountModal({
  copy,
  dialogRef,
  locale,
}: {
  copy: ReferralPageCopy;
  dialogRef: RefObject<HTMLDialogElement | null>;
  locale: AppLocale;
}) {
  const appPromo = getMessages(locale).appPromoSection;
  const { googlePlayLink, appStoreLink } = getClientAreaAppStoreLinks(locale);
  const close = () => dialogRef.current?.close();

  return (
    <dialog
      aria-labelledby="referral-live-account-title"
      className="animated-dialog m-auto max-h-[calc(100dvh-2rem)] w-[min(92vw,26rem)] overflow-y-auto rounded-3xl border border-yellow-500/40 bg-zinc-950 p-0 text-center text-zinc-100 backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      // A click on the backdrop targets the dialog itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      ref={dialogRef}
    >
      <div className="relative aspect-[4/3] bg-linear-to-b from-yellow-500/20 to-transparent">
        <Image
          alt=""
          className="object-contain object-bottom p-4 pb-0"
          fill
          sizes="26rem"
          src="/assets/sorry-image.webp"
        />
      </div>
      <div className="space-y-3 p-6">
        <h3
          className="text-xl font-bold text-white"
          id="referral-live-account-title"
        >
          {copy.registrationNeedsLiveTitle}
        </h3>

        <p className="text-sm leading-relaxed text-zinc-300">
          {copy.registrationNeedsLive}
        </p>

        <p className="pt-1 text-sm font-semibold text-yellow-300">
          {copy.registrationOpenLive}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <StoreBadgeLink
            alt={appPromo.googlePlayAlt}
            className="inline-flex"
            href={googlePlayLink}
            imageClassName="h-auto w-full object-contain"
            imageSrc="/assets/gp-button.webp"
            sizes="12rem"
          />

          <StoreBadgeLink
            alt={appPromo.appStoreAlt}
            className="inline-flex"
            href={appStoreLink}
            imageClassName="h-auto w-full object-contain"
            imageSrc="/assets/as-button.webp"
            sizes="12rem"
          />
        </div>

        <button
          className="w-full py-2 text-sm font-semibold text-zinc-400 hover:text-yellow-300 cursor-pointer"
          onClick={close}
          type="button"
        >
          {copy.registrationLater}
        </button>
      </div>
    </dialog>
  );
}
