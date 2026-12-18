type ClientAreaRegulerTradePilotPerformanceInsightProps = {
  label: string;
  value: string;
};

export function ClientAreaRegulerTradePilotPerformanceInsight({
  label,
  value,
}: ClientAreaRegulerTradePilotPerformanceInsightProps) {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3">
      <p className="text-xs text-zinc-400">{label}</p>
      <strong className="mt-1 block text-sm font-bold text-white">{value}</strong>
    </article>
  );
}
