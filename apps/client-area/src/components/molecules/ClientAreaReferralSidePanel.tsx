import { ChevronRight, Mail, MessageCircle } from "lucide-react";

import {
  REFERRAL_HELP_EMAIL,
  REFERRAL_HELP_WHATSAPP,
  type ReferralCircleCopy,
} from "@/lib/client-area-referral-circle.shared";
import { buildWhatsAppHref } from "@/lib/whatsapp";

const CARD = "rounded-3xl border border-white/5 bg-zinc-900/80 p-5 sm:p-7";

export function ClientAreaReferralSidePanel({
  copy,
}: {
  copy: ReferralCircleCopy;
}) {
  const whatsAppHref = buildWhatsAppHref(REFERRAL_HELP_WHATSAPP);

  return (
    <aside className="space-y-6">
      <section className={CARD}>
        <h2 className="text-lg font-bold text-white">{copy.faq.title}</h2>
        <div className="mt-4 space-y-3">
          {copy.faq.items.map((item, index) => (
            <details
              className="animated-details group rounded-2xl border border-white/10 bg-zinc-800/50 p-4"
              key={item.question}
              name="referral-faq"
              open={index === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-white [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronRight
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-zinc-500 transition group-open:rotate-90"
                />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {item.answer || copy.faq.pending}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className={CARD}>
        <h2 className="text-lg font-bold text-white">{copy.help.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          {copy.help.description}
        </p>
        <a
          className="mt-4 flex items-center gap-3 text-sm text-white hover:text-yellow-400"
          href={whatsAppHref}
          rel="noreferrer"
          target="_blank"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4 shrink-0 text-yellow-400" />
          {REFERRAL_HELP_WHATSAPP} {copy.help.chatOnly}
        </a>
        <a
          className="mt-3 flex items-center gap-3 break-all text-sm text-white hover:text-yellow-400"
          href={`mailto:${REFERRAL_HELP_EMAIL}`}
        >
          <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-yellow-400" />
          {REFERRAL_HELP_EMAIL}
        </a>
        <a
          className="mt-4 flex items-center justify-center gap-2 rounded-full bg-yellow-400 px-4 py-3 text-sm font-bold text-black transition hover:bg-yellow-300"
          href={whatsAppHref}
          rel="noreferrer"
          target="_blank"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          {copy.help.chat}
        </a>
      </section>
    </aside>
  );
}
