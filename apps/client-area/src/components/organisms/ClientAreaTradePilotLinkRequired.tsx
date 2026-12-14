import { Link2 } from "lucide-react";
import { Suspense } from "react";

import { ClientAreaTradePilotLinkQueryNotice } from "@/components/molecules/ClientAreaTradePilotLinkQueryNotice";
import type { AppMessages } from "@/locales";

type ClientAreaTradePilotLinkRequiredProps = {
  connectHref: string;
  copy: AppMessages["clientArea"]["tradePilotPage"]["link"];
};

/** Gerbang Trade Pilot: nasabah wajib menautkan akun TradePilot.id dulu. */
export function ClientAreaTradePilotLinkRequired({
  connectHref,
  copy,
}: ClientAreaTradePilotLinkRequiredProps) {
  return (
    <section className="mx-auto flex min-h-[420px] max-w-2xl items-center justify-center">
      <div className="w-full rounded-3xl border border-amber-500/30 bg-zinc-900/5 p-6 text-center backdrop-blur-sm sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400">
          <Link2 className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-xl font-bold text-white sm:text-2xl">{copy.requiredTitle}</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-zinc-400">{copy.requiredDescription}</p>
        <div className="mx-auto mt-5 max-w-xl empty:hidden">
          <Suspense fallback={null}>
            <ClientAreaTradePilotLinkQueryNotice copy={copy} />
          </Suspense>
        </div>
        {/* Navigasi penuh (bukan fetch): route ini meredirect ke halaman consent TradePilot.id. */}
        <a
          href={connectHref}
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-yellow-500 bg-linear-to-b from-yellow-500 to-yellow-600 px-5 py-2.5 text-sm font-semibold text-black transition-all duration-300 ease-in-out hover:from-yellow-600 hover:to-yellow-700"
        >
          <Link2 className="h-4 w-4" />
          {copy.connect} {copy.providerName}
        </a>
        <p className="mx-auto mt-4 max-w-md text-xs leading-5 text-zinc-500">{copy.privacyNote}</p>
      </div>
    </section>
  );
}
