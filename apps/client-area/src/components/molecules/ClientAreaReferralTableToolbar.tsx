import { useRef } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";

import { ClientAreaReferralSearchField } from "@/components/atoms/ClientAreaReferralSearchField";

type ClientAreaReferralTableToolbarProps = {
  dates: {
    label: string;
    max?: string;
    min?: string;
    onChange: (value: string) => void;
    value: string;
  }[];
  labels: { apply: string; button: string; close: string };
  reset: { disabled: boolean; label: string; onClick: () => void };
  search: {
    label: string;
    onChange: (value: string) => void;
    placeholder: string;
    value: string;
  };
  selects: {
    label: string;
    onChange: (value: string) => void;
    options: { label: string; value: string }[];
    value: string;
  }[];
  subtitle: string;
  title: string;
};

const FIELD =
  "h-12 w-full min-w-0 rounded-xl border border-white/15 bg-zinc-900 px-3 text-sm text-zinc-100 [color-scheme:dark] focus:border-yellow-500/60 focus:outline-none";
const BUTTON =
  "inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-medium text-zinc-100 transition hover:border-yellow-500/40 hover:text-yellow-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500/60";
const LABEL = "flex min-w-0 flex-col gap-1.5 text-xs text-zinc-400";

export function ClientAreaReferralTableToolbar({
  dates,
  labels,
  reset,
  search,
  selects,
  subtitle,
  title,
}: ClientAreaReferralTableToolbarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <ClientAreaReferralSearchField
          label={search.label}
          onChange={search.onChange}
          placeholder={search.placeholder}
          value={search.value}
        />
        <button
          aria-haspopup="dialog"
          className={BUTTON}
          onClick={() => dialogRef.current?.showModal()}
          type="button"
        >
          <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
          {labels.button}
        </button>
      </div>

      <dialog
        aria-label={labels.button}
        className="animated-dialog m-auto w-[min(92vw,28rem)] rounded-3xl border border-yellow-500/30 bg-zinc-950 p-0 text-zinc-100 backdrop:bg-black/70"
        // A click on the backdrop targets the dialog itself.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        ref={dialogRef}
      >
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-white">
              {labels.button}
            </h3>
            <button
              aria-label={labels.close}
              className="rounded-full p-2 text-zinc-400 hover:text-yellow-300"
              onClick={close}
              type="button"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          {selects.map((select) => (
            <label className={LABEL} key={select.label}>
              {select.label}
              <select
                className={FIELD}
                onChange={(event) => select.onChange(event.target.value)}
                value={select.value}
              >
                {select.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <div className="grid grid-cols-2 gap-3">
            {dates.map((date) => (
              <label className={LABEL} key={date.label}>
                {date.label}
                <input
                  className={FIELD}
                  max={date.max || undefined}
                  min={date.min || undefined}
                  onChange={(event) => date.onChange(event.target.value)}
                  type="date"
                  value={date.value}
                />
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              className={`${BUTTON} disabled:pointer-events-none disabled:opacity-40`}
              disabled={reset.disabled}
              onClick={reset.onClick}
              type="button"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              {reset.label}
            </button>
            <button
              className="inline-flex h-12 items-center justify-center rounded-xl bg-yellow-400 px-4 text-sm font-bold text-black hover:bg-yellow-300"
              onClick={close}
              type="button"
            >
              {labels.apply}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
