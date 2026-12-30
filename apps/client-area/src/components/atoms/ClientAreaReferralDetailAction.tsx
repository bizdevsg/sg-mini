import { ChevronRight } from "lucide-react";

type ClientAreaReferralDetailActionProps = {
  hint: string;
  label: string;
};

/** No client/lead detail page or API exists yet, so this is not a link. */
export function ClientAreaReferralDetailAction({
  hint,
  label,
}: ClientAreaReferralDetailActionProps) {
  return (
    <button
      aria-disabled="true"
      className="inline-flex cursor-not-allowed items-center gap-1 text-sm font-semibold text-yellow-400/70"
      title={hint}
      type="button"
    >
      {label}
      <ChevronRight aria-hidden="true" className="h-4 w-4" />
    </button>
  );
}
