import { Search } from "lucide-react";

type ClientAreaReferralSearchFieldProps = {
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  value: string;
};

export function ClientAreaReferralSearchField({
  label,
  onChange,
  placeholder,
  value,
}: ClientAreaReferralSearchFieldProps) {
  return (
    <label className="relative block w-full min-w-0 sm:w-80">
      <span className="sr-only">{label}</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
      />
      <input
        autoComplete="off"
        className="h-12 w-full rounded-xl border border-white/15 bg-transparent pl-11 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-yellow-500/60 focus:outline-none"
        maxLength={80}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="search"
        value={value}
      />
    </label>
  );
}
