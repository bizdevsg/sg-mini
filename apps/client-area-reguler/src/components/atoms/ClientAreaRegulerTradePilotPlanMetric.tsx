type ClientAreaRegulerTradePilotPlanMetricProps = {
  description?: string;
  descriptionTone?: "default" | "success";
  label: string;
  tone?: "default" | "danger" | "success";
  value: string;
  variant?: "default" | "compact";
};

const VALUE_CLASS_NAMES = {
  default: "text-white",
  danger: "text-red-400",
  success: "text-emerald-400",
} as const;

export function ClientAreaRegulerTradePilotPlanMetric({
  description,
  descriptionTone = "default",
  label,
  tone = "default",
  value,
  variant = "default",
}: ClientAreaRegulerTradePilotPlanMetricProps) {
  return (
    <div
      className={`${variant === "compact" ? "rounded-xl bg-zinc-900/70 backdrop-blur-sm" : "rounded-2xl bg-zinc-900/95"} border border-zinc-700/80 p-4`}
    >
      <p
        className={`${variant === "compact" ? "text-xs" : "text-xs sm:text-sm"} font-medium text-zinc-400`}
      >
        {label}
      </p>
      <strong
        className={`${variant === "compact" ? "mt-1 text-sm" : "mt-3 text-base"} block font-black ${VALUE_CLASS_NAMES[tone]}`}
      >
        {value}
      </strong>
      {description ? (
        <p
          className={`${variant === "compact" ? "mt-1" : "mt-2"} text-[11px] leading-4 sm:text-xs sm:leading-5 ${descriptionTone === "success" ? "font-bold text-emerald-400" : "text-zinc-500"}`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
