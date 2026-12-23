import { ChevronLeft, ChevronRight } from "lucide-react";

import { fillReferralTemplate } from "@/lib/client-area-referral-overview.shared";

type ClientAreaReferralPaginationProps = {
  labels: { next: string; page: string; previous: string };
  onPageChange: (page: number) => void;
  page: number;
  pageCount: number;
  showing: string;
};

const CONTROL_BASE =
  "inline-flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500/60";
const ARROW_CONTROL = `${CONTROL_BASE} border-white/15 text-zinc-200 hover:border-yellow-500/40 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-white/15`;

export function ClientAreaReferralPagination({
  labels,
  onPageChange,
  page,
  pageCount,
  showing,
}: ClientAreaReferralPaginationProps) {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <div className="flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-zinc-400">{showing}</p>
      <nav className="flex flex-wrap items-center gap-2">
        <button
          aria-label={labels.previous}
          className={ARROW_CONTROL}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        {pages.map((pageNumber) => (
          <button
            aria-current={pageNumber === page ? "page" : undefined}
            aria-label={fillReferralTemplate(labels.page, { page: pageNumber })}
            className={`${CONTROL_BASE} ${
              pageNumber === page
                ? "border-yellow-500/60 bg-yellow-500/20 text-yellow-400"
                : "border-white/15 text-zinc-200 hover:border-yellow-500/40"
            }`}
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            type="button"
          >
            {pageNumber}
          </button>
        ))}
        <button
          aria-label={labels.next}
          className={ARROW_CONTROL}
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          type="button"
        >
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
