import { formatPercentChange } from "@/lib/format";

type Props = {
  label: string;
  value: string;
  percentChange: number | null;
  error?: string;
};

export default function KpiCard({ label, value, percentChange, error }: Props) {
  if (error) {
    return (
      <div className="rounded-2xl border border-border bg-panel p-6">
        <div className="text-sm font-medium text-muted">{label}</div>
        <div className="mt-3 text-lg font-semibold text-down">Unavailable</div>
        <div className="mt-1 text-xs text-muted">{error}</div>
      </div>
    );
  }

  const isUp = percentChange !== null && percentChange > 0;
  const isDown = percentChange !== null && percentChange < 0;
  const changeColor = isUp ? "text-up" : isDown ? "text-down" : "text-muted";
  const arrow = isUp ? "▲" : isDown ? "▼" : "";

  return (
    <div className="rounded-2xl border border-border bg-panel p-6">
      <div className="text-sm font-medium text-muted">{label}</div>
      <div className="mt-3 text-5xl font-bold tracking-tight tabular-nums">
        {value}
      </div>
      <div className={`mt-3 text-sm font-semibold ${changeColor}`}>
        {arrow} {formatPercentChange(percentChange)}
        <span className="ml-1 font-normal text-muted">vs last week</span>
      </div>
    </div>
  );
}
