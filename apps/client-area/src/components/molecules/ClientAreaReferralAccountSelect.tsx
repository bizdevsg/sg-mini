"use client";

type ClientAreaReferralAccountSelectProps = {
  id: string;
  label: string;
  placeholder: string;
  accounts: string[];
  value: string;
  disabled?: boolean;
  onChange: (account: string) => void;
};

/** Labelled native select for the customer's live accounts (keyboard and screen-reader friendly). */
export function ClientAreaReferralAccountSelect({
  id,
  label,
  placeholder,
  accounts,
  value,
  disabled = false,
  onChange,
}: ClientAreaReferralAccountSelectProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-white">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-white/10 bg-zinc-800 px-4 py-3 text-white focus:border-yellow-400 focus:outline-none disabled:opacity-60"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {accounts.map((account) => (
          <option key={account} value={account}>
            {account}
          </option>
        ))}
      </select>
    </div>
  );
}
