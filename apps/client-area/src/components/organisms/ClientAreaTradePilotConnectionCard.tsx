"use client";

import { Link2, Link2Off, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  ClientAreaTradePilotLinkNotice,
  type ClientAreaTradePilotLinkResult,
} from "@/components/molecules/ClientAreaTradePilotLinkNotice";
import { formatLocaleDateTime, type AppLocale, type AppMessages } from "@/locales";

export type ClientAreaTradePilotConnection = {
  status: "linked" | "unlinked";
  required: boolean;
  emailMasked: string | null;
  linkedAt: string | null;
};

type ClientAreaTradePilotConnectionCardProps = {
  connectHref: string;
  connection: ClientAreaTradePilotConnection;
  copy: AppMessages["clientArea"]["tradePilotPage"]["link"];
  locale: AppLocale;
  result: ClientAreaTradePilotLinkResult | null;
};

/** Kartu "Akun Terhubung" ala Discord Connections untuk TradePilot.id. */
export function ClientAreaTradePilotConnectionCard({
  connectHref,
  connection,
  copy,
  locale,
  result,
}: ClientAreaTradePilotConnectionCardProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const linked = connection.status === "linked";

  const disconnect = async () => {
    setPending(true);
    setError(false);
    try {
      const response = await fetch("/api/client-area/trade-pilot/connect", {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(String(response.status));
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
      setConfirming(false);
    }
  };

  return (
    <section className="space-y-3" aria-labelledby="tp-connection-title">
      <h2 id="tp-connection-title" className="text-base font-semibold text-white">
        {copy.sectionTitle}
      </h2>
      {result ? <ClientAreaTradePilotLinkNotice copy={copy} result={result} /> : null}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-700/60 bg-zinc-900/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
            {linked ? <Link2 className="h-5 w-5" /> : <Link2Off className="h-5 w-5" />}
          </span>
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              {copy.providerName}
              {!linked && connection.required ? (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                  {copy.requiredBadge}
                </span>
              ) : null}
            </p>
            {linked ? (
              <>
                <p className="mt-0.5 text-sm text-zinc-300">
                  {copy.connectedAs.replace("{account}", connection.emailMasked ?? "—")}
                </p>
                {connection.linkedAt ? (
                  <p className="text-xs text-zinc-500">
                    {copy.connectedSince.replace("{date}", formatLocaleDateTime(connection.linkedAt, locale))}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-0.5 max-w-md text-sm text-zinc-400">{copy.cardDescription}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {linked ? (
            <>
              {confirming ? (
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded-lg px-3 py-2 text-sm text-zinc-400 hover:text-white"
                >
                  {copy.cancel}
                </button>
              ) : null}
              <button
                type="button"
                disabled={pending}
                onClick={() => (confirming ? void disconnect() : setConfirming(true))}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
                  confirming
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "border border-zinc-600 text-zinc-200 hover:border-zinc-400"
                }`}
              >
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2Off className="h-4 w-4" />}
                {confirming ? copy.disconnectConfirm : copy.disconnect}
              </button>
            </>
          ) : (
            <a
              href={connectHref}
              className="inline-flex items-center gap-2 rounded-lg border border-yellow-500 bg-linear-to-b from-yellow-500 to-yellow-600 px-4 py-2 text-sm font-semibold text-black transition-all duration-300 hover:from-yellow-600 hover:to-yellow-700"
            >
              <Link2 className="h-4 w-4" />
              {copy.connect}
            </a>
          )}
        </div>
      </div>
      {error ? <p className="text-xs text-red-400">{copy.disconnectError}</p> : null}
      {!linked ? <p className="text-xs text-zinc-500">{copy.privacyNote}</p> : null}
    </section>
  );
}
