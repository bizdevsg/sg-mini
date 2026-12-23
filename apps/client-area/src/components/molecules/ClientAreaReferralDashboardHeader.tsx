import Link from "next/link";
import { CornerUpLeft, Info } from "lucide-react";

type ClientAreaReferralDashboardHeaderProps = {
  backHref: string;
  backLabel: string;
  howItWorksLabel: string;
  title: string;
};

export function ClientAreaReferralDashboardHeader({
  backHref,
  backLabel,
  howItWorksLabel,
  title,
}: ClientAreaReferralDashboardHeaderProps) {
  return (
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
      <Link
        className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-zinc-300 transition hover:text-yellow-400"
        href={backHref}
        prefetch={false}
      >
        <Info aria-hidden="true" className="h-4 w-4" />
        {howItWorksLabel}
      </Link>
    </div>
  );
}
