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
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            aria-label={backLabel}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-yellow-500 text-black transition hover:bg-yellow-400"
            href={backHref}
            prefetch={false}
          >
            <CornerUpLeft aria-hidden="true" className="h-5 w-5 stroke-3" />
          </Link>
          <h1 className="truncate text-2xl font-bold tracking-tight text-white sm:text-3xl">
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
