"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatNumber, formatShortDate } from "@/lib/format";

type Props = {
  daily: { date: string; visits: number }[];
};

export default function VisitsChart({ daily }: Props) {
  if (!daily.length) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-muted">
        No visit data available
      </div>
    );
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={daily} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#232327" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            tick={{ fill: "#8b8b93", fontSize: 12 }}
            axisLine={{ stroke: "#232327" }}
            tickLine={false}
            interval={Math.ceil(daily.length / 8)}
          />
          <YAxis
            tick={{ fill: "#8b8b93", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatNumber(v)}
            width={48}
          />
          <Tooltip
            contentStyle={{
              background: "#141417",
              border: "1px solid #232327",
              borderRadius: 12,
              color: "#f2f2f4",
            }}
            labelFormatter={(label) => formatShortDate(label as string)}
            formatter={(value: number) => [formatNumber(value), "Visits"]}
          />
          <Line
            type="monotone"
            dataKey="visits"
            stroke="#3ddc84"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
