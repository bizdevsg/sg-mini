import { FileText, ImageIcon, MessageSquare, Share2 } from "lucide-react";

import { useClientAreaProfile } from "@/components/providers/ClientAreaProfileProvider";
import { fillReferralTemplate } from "@/lib/client-area-referral-overview.shared";
import {
  getReferralShare,
  type ReferralCircleCopy,
} from "@/lib/client-area-referral-circle.shared";

const ROW =
  "flex w-full items-center gap-4 rounded-2xl border border-white/10 bg-zinc-800/50 p-4 text-left";

export function ClientAreaReferralMaterialsCard({
  copy,
}: {
  copy: ReferralCircleCopy;
}) {
  const { materials } = copy;
  const { accountId, accountIds } = useClientAreaProfile();
  const { code, link } = getReferralShare(accountIds.real ?? accountId);
  const message = fillReferralTemplate(copy.code.shareText, { code, link });
  // Only the WhatsApp template exists today; the other files are not available.
  const rows = [
    {
      ...materials.brochure,
      href: `https://brosur.sg-berjangka.com/`,
      Icon: FileText,
    },
    {
      ...materials.template,
      href: `https://wa.me/?text=${encodeURIComponent(message)}`,
      Icon: MessageSquare,
    },
    { ...materials.banner, href: null, Icon: ImageIcon },
  ];

  return (
    <section className="rounded-3xl border border-white/5 bg-zinc-900/80 p-5 sm:p-8">
      <h2 className="text-lg font-bold text-white">{materials.title}</h2>
      <p className="mt-2 text-sm text-zinc-400">{materials.subtitle}</p>
      <ul className="mt-4 space-y-3">
        {rows.map(({ href, Icon, note, title }) => {
          const content = (
            <>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-zinc-800 text-yellow-400">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-white">
                  {title}
                </span>
                <span className="block text-xs text-zinc-400">
                  {href ? note : `${note} · ${materials.comingSoon}`}
                </span>
              </span>
              <Share2
                aria-label={href ? materials.share : undefined}
                className={`h-4 w-4 shrink-0 ${href ? "text-yellow-400" : "text-zinc-600"}`}
              />
            </>
          );

          return (
            <li key={title}>
              {href ? (
                <a
                  className={`${ROW} transition hover:border-yellow-500/50`}
                  href={href}
                  rel="noreferrer"
                  target="_blank"
                >
                  {content}
                </a>
              ) : (
                <div className={ROW}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
