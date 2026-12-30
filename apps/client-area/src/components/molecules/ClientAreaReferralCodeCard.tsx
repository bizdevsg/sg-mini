"use client";

import { useState } from "react";
import { Copy, MessageCircle, Send } from "lucide-react";

import { useClientAreaProfile } from "@/components/providers/ClientAreaProfileProvider";
import { fillReferralTemplate } from "@/lib/client-area-referral-overview.shared";
import {
  getReferralShare,
  type ReferralCircleCopy,
} from "@/lib/client-area-referral-circle.shared";

const PILL =
  "inline-flex items-center gap-2 rounded-full border border-white/10 bg-zinc-800/70 px-4 py-2.5 text-sm text-white transition hover:border-yellow-500/50";
const COPY_BUTTON =
  "inline-flex shrink-0 items-center gap-2 rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-black transition hover:bg-yellow-300";

export function ClientAreaReferralCodeCard({
  copy,
  id,
}: {
  copy: ReferralCircleCopy;
  id: string;
}) {
  const { accountId, accountIds } = useClientAreaProfile();
  const { code, link } = getReferralShare(accountIds.real ?? accountId);
  const [copied, setCopied] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const text = fillReferralTemplate(copy.code.shareText, { code, link });

  async function copyValue(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <section
      className="scroll-mt-24 rounded-3xl border border-white/5 bg-zinc-900/80 p-5 sm:p-8"
      id={id}
    >
      <h2 className="text-lg font-bold text-white">{copy.code.title}</h2>
      <p className="mt-1 text-sm text-zinc-400">{copy.code.subtitle}</p>

      <div className="mt-5 flex flex-col gap-5 md:flex-row">
        <div className="shrink-0 rounded-2xl border border-dashed border-yellow-500 bg-zinc-800/50 p-5">
          <p className="text-sm font-semibold text-zinc-400">{copy.code.label}</p>
          <p className="mt-1 break-all text-3xl font-bold tracking-widest text-white">
            {code}
          </p>
          <button
            className={`mt-3 ${COPY_BUTTON}`}
            onClick={() => void copyValue(code)}
            type="button"
          >
            <Copy aria-hidden="true" className="h-4 w-4" />
            {copied === code ? copy.code.copied : copy.code.copyCode}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-400">{copy.code.orLink}</p>
          <div className="mt-2 flex items-center justify-between gap-3 rounded-full border border-white/10 bg-zinc-800/70 py-2 pl-5 pr-2">
            <span className="truncate text-sm text-white">{link}</span>
            <button
              className={COPY_BUTTON}
              onClick={() => void copyValue(link)}
              type="button"
            >
              <Copy aria-hidden="true" className="h-4 w-4" />
              {copied === link ? copy.code.copied : copy.code.copy}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              className={PILL}
              href={`https://wa.me/?text=${encodeURIComponent(text)}`}
              rel="noreferrer"
              target="_blank"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4 text-yellow-400" />
              WhatsApp
            </a>
            <a
              className={PILL}
              href={`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`}
              rel="noreferrer"
              target="_blank"
            >
              <Send aria-hidden="true" className="h-4 w-4 text-yellow-400" />
              Telegram
            </a>
          </div>
          <p aria-live="polite" className="mt-2 text-sm text-red-300">
            {failed ? copy.code.copyFailed : ""}
          </p>
        </div>
      </div>
    </section>
  );
}
