const CHART_WIDTH = 640;
const CHART_HEIGHT = 300;
const CHART_PADDING = { bottom: 34, left: 46, right: 16, top: 12 };

type ClientAreaReferralWeeklyChartProps = {
  ariaLabel: string;
  days: string[];
  emptyMessage?: string;
  formatTick: (value: number) => string;
  kind: "bars" | "line";
  ticks: number[];
  values: number[];
};

export function ClientAreaReferralWeeklyChart({
  ariaLabel,
  days,
  emptyMessage,
  formatTick,
  kind,
  ticks,
  values,
}: ClientAreaReferralWeeklyChartProps) {
  const top = ticks[ticks.length - 1] || 1;
  const plotWidth = CHART_WIDTH - CHART_PADDING.left - CHART_PADDING.right;
  const plotHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;
  const baseline = CHART_PADDING.top + plotHeight;
  const toY = (value: number) =>
    baseline - (Math.min(Math.max(value, 0), top) / top) * plotHeight;
  const toX = (index: number) =>
    CHART_PADDING.left + (plotWidth * (index + 0.5)) / values.length;
  const isEmpty = values.every((value) => value <= 0);
  const showEmptyMessage = Boolean(emptyMessage) && isEmpty;

  return (
    <svg
      aria-label={ariaLabel}
      className="mt-4 h-auto w-full"
      role="img"
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
    >
      {ticks.map((tick) => (
        <g key={tick}>
          <line
            className="stroke-white/10"
            x1={CHART_PADDING.left}
            x2={CHART_WIDTH - CHART_PADDING.right}
            y1={toY(tick)}
            y2={toY(tick)}
          />
          <text
            className="fill-zinc-400 text-[12px]"
            dominantBaseline="middle"
            textAnchor="end"
            x={CHART_PADDING.left - 10}
            y={toY(tick)}
          >
            {formatTick(tick)}
          </text>
        </g>
      ))}

      {days.map((day, index) => (
        <text
          className="fill-zinc-300 text-[13px]"
          key={day}
          textAnchor="middle"
          x={toX(index)}
          y={CHART_HEIGHT - 8}
        >
          {day}
        </text>
      ))}

      {kind === "bars" ? (
        values.map((value, index) =>
          value > 0 ? (
            <rect
              className="fill-yellow-400"
              height={Math.max(baseline - toY(value), 2)}
              key={days[index]}
              rx={6}
              width={26}
              x={toX(index) - 13}
              y={toY(value)}
            />
          ) : null,
        )
      ) : (
        <>
          <polyline
            className="stroke-yellow-400"
            fill="none"
            points={values
              .map((value, index) => `${toX(index)},${toY(value)}`)
              .join(" ")}
            strokeLinejoin="round"
            strokeWidth={2.5}
          />
          {values.map((value, index) => (
            <circle
              className="fill-yellow-400"
              cx={toX(index)}
              cy={toY(value)}
              key={days[index]}
              r={3.5}
            />
          ))}
        </>
      )}

      {showEmptyMessage ? (
        <text
          className="fill-zinc-300 text-[14px]"
          dominantBaseline="middle"
          textAnchor="middle"
          x={CHART_PADDING.left + plotWidth / 2}
          y={CHART_PADDING.top + plotHeight / 2}
        >
          {emptyMessage}
        </text>
      ) : null}
    </svg>
  );
}
