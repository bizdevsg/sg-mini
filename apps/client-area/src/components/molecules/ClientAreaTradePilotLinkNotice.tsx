import { CheckCircle2, CircleAlert } from "lucide-react";

import type { AppMessages } from "@/locales";

type LinkCopy = AppMessages["clientArea"]["tradePilotPage"]["link"];
export type ClientAreaTradePilotLinkResult = keyof LinkCopy["results"];

type ClientAreaTradePilotLinkNoticeProps = {
  copy: LinkCopy;
  result: ClientAreaTradePilotLinkResult;
};

/** Pesan hasil penautan TradePilot.id (dari `?tp_link=` setelah callback). */
export function ClientAreaTradePilotLinkNotice({ copy, result }: ClientAreaTradePilotLinkNoticeProps) {
  const ok = result === "linked";
  const neutral = result === "cancelled";
  const Icon = ok ? CheckCircle2 : CircleAlert;
  return (
    <p
      role="status"
      className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-left text-sm ${
        ok
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : neutral
            ? "border-zinc-500/30 bg-zinc-500/10 text-zinc-300"
            : "border-red-500/30 bg-red-500/10 text-red-300"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{copy.results[result]}</span>
    </p>
  );
}
