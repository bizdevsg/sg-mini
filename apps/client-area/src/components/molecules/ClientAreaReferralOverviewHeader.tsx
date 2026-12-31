import Link from "next/link";
import { CornerUpLeft } from "lucide-react";

import { ClientAreaReferralBadge } from "@/components/atoms/ClientAreaReferralBadge";

type ClientAreaReferralOverviewHeaderProps = {
  backHref: string;
  backLabel: string;
  breadcrumbCurrent: string;
  breadcrumbRoot: string;
  sampleBadge?: string;
  subtitle: string;
  title: string;
};

export function ClientAreaReferralOverviewHeader({
  backHref,
  backLabel,
  breadcrumbCurrent,
  breadcrumbRoot,
  sampleBadge,
  subtitle,
  title,
}: ClientAreaReferralOverviewHeaderProps) {
  return (
    <header className="space-y-3">
      <p className="text-sm text-zinc-300">
        {breadcrumbRoot}
        <span aria-hidden="true" className="px-2 text-zinc-500">
          /
        </span>
        {breadcrumbCurrent}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            aria-label={backLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-yellow-500 text-black transition hover:bg-yellow-400"
            href={backHref}
            prefetch={false}
          >
            <CornerUpLeft aria-hidden="true" className="h-4 w-4 stroke-3" />
          </Link>
          <h1 className="text-xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
        </div>
        {sampleBadge ? (
          <ClientAreaReferralBadge tone="sample">
            {sampleBadge}
          </ClientAreaReferralBadge>
        ) : null}
      </div>
      <p className="text-base text-zinc-300">{subtitle}</p>
    </header>
  );
}
