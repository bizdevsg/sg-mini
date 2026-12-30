import { ArrowDownUp } from "lucide-react";

import { ClientAreaReferralSearchField } from "@/components/atoms/ClientAreaReferralSearchField";

type ClientAreaReferralTableToolbarProps = {
  search: {
    label: string;
    onChange: (value: string) => void;
    placeholder: string;
    value: string;
  };
  sort: {
    label: string;
    newestFirst: boolean;
    newestText: string;
    oldestText: string;
    onToggle: () => void;
  };
  subtitle: string;
  title: string;
};

export function ClientAreaReferralTableToolbar({
  search,
  sort,
  subtitle,
  title,
}: ClientAreaReferralTableToolbarProps) {
  const sortState = sort.newestFirst ? sort.newestText : sort.oldestText;

  return (
    <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <ClientAreaReferralSearchField
          label={search.label}
          onChange={search.onChange}
          placeholder={search.placeholder}
          value={search.value}
        />
        <button
          aria-label={`${sort.label}: ${sortState}`}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 px-5 text-sm font-medium text-zinc-100 transition hover:border-yellow-500/40 hover:text-yellow-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500/60"
          onClick={sort.onToggle}
          title={sortState}
          type="button"
        >
          {sort.label}
          <ArrowDownUp aria-hidden="true" className="h-4 w-4 text-zinc-400" />
        </button>
      </div>
    </div>
  );
}
