"use client";

import { BadgeCheck, Camera, UserRound } from "lucide-react";

import {
  useClientAreaProfile,
  useClientAreaProfilePhoto,
} from "@/components/providers/ClientAreaProfileProvider";
import { useClientAreaAccountMode } from "@/components/providers/ClientAreaAccountModeProvider";
import { resolveClientAreaAccountId } from "@/lib/client-area-profile.shared";
import { getMessages, type AppLocale } from "@/locales";

type ClientAreaAccountHeaderProps = {
  locale: AppLocale;
};

export function ClientAreaAccountHeader({
  locale,
}: ClientAreaAccountHeaderProps) {
  const accountPage = getMessages(locale).clientArea.accountPage;
  // Name, email and account number come from the session (list-account) — one
  // set for the person, not split per Demo/Real.
  const profile = useClientAreaProfile();
  const photoUrl = useClientAreaProfilePhoto();
  const { accountMode } = useClientAreaAccountMode();
  const activeAccountId = resolveClientAreaAccountId(profile, accountMode);

  return (
    <header className="overflow-hidden rounded-[28px] border border-yellow-600/40 bg-[#0a0a0c] bg-[url('/assets/BALANCE-CARD-HOME-DESKTOP.webp')] bg-cover bg-center shadow-xl shadow-black/35">
      <div className="flex flex-col gap-5 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-yellow-400 sm:h-24 sm:w-24">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={`${accountPage.viewOnly.photoLabel} ${profile.displayName}`}
                width={96}
                height={96}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center">
                <UserRound
                  aria-hidden="true"
                  className="h-10 w-10 text-yellow-900"
                />
              </div>
            )}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 grid h-6 place-items-center bg-black/55 text-white"
            >
              <Camera className="h-4 w-4" />
            </span>
          </div>

          <div className="min-w-0">
            <h1 className="break-words text-xl font-bold capitalize text-white sm:text-2xl">
              {profile.displayName}
            </h1>
            <p className="mt-1 break-all text-sm font-medium text-yellow-400">
              {profile.email}
            </p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-orange-500 py-1 pl-3 pr-1.5 text-sm font-bold text-black">
              {accountPage.viewOnly.badge}
              <BadgeCheck aria-hidden="true" className="h-4 w-4 text-black" />
            </span>
          </div>
        </div>

        <div className="w-full rounded-xl border border-white/10 bg-white/1 backdrop-blur-xs px-5 py-3 lg:w-auto lg:min-w-48">
          <span className="block text-sm font-medium capitalize text-zinc-300">
            {accountPage.viewOnly.accountIdLabel}
          </span>
          <span className="mt-1 block text-xl font-extrabold tracking-wide text-yellow-400">
            {activeAccountId}
          </span>
        </div>
      </div>
    </header>
  );
}
