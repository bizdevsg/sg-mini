type ClientAreaReferralLegendStatProps = {
  label: string;
  markerClassName: string;
  value: string;
};

export function ClientAreaReferralLegendStat({
  label,
  markerClassName,
  value,
}: ClientAreaReferralLegendStatProps) {
  return (
    <div className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-[3px] ${markerClassName}`}
      />
      <div>
        <p className="text-2xl font-semibold leading-tight text-white">
          {value}
        </p>
        <p className="text-sm text-zinc-400">{label}</p>
      </div>
    </div>
  );
}
