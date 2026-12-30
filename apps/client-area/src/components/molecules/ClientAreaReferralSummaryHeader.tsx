import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ClientAreaReferralBadge } from "@/components/atoms/ClientAreaReferralBadge";

type ClientAreaReferralSummaryHeaderProps = {
  actionHref: string;
  actionLabel: string;
  headingId: string;
  sampleBadge?: string;
  title: string;
};

export function ClientAreaReferralSummaryHeader({
  actionHref,
  actionLabel,
  headingId,
  sampleBadge,
  title,
}: ClientAreaReferralSummaryHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2
          className="text-xl font-semibold text-white sm:text-2xl"
          id={headingId}
        >
          {title}
        </h2>
        {sampleBadge ? (
          <ClientAreaReferralBadge tone="sample">
            {sampleBadge}
          </ClientAreaReferralBadge>
        ) : null}
      </div>
      <Link
        className="inline-flex items-center gap-2 rounded-xl bg-yellow-500 px-5 py-2.5 text-sm font-bold text-black transition hover:bg-yellow-400"
        href={actionHref}
        prefetch={false}
      >
        {actionLabel}
        <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
  );
}
