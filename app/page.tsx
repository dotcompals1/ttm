"use client";

import { useEffect, useState, useCallback } from "react";
import KpiCard from "@/components/KpiCard";
import VisitsChart from "@/components/VisitsChart";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { MetricsResponse } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/metrics", { cache: "no-store" });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const json = (await res.json()) as MetricsResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load metrics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visits = data?.visits && !("error" in data.visits) ? data.visits : null;
  const visitsError = data?.visits && "error" in data.visits ? data.visits.error : undefined;
  const spend = data?.spend && !("error" in data.spend) ? data.spend : null;
  const spendError = data?.spend && "error" in data.spend ? data.spend.error : undefined;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Marketing Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {loading
              ? "Refreshing…"
              : data
              ? `Live as of ${new Date(data.generatedAt).toLocaleString()}`
              : "—"}
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="rounded-full border border-border bg-panel px-4 py-2 text-sm font-medium text-white transition hover:border-up/50 disabled:opacity-50"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-down/40 bg-down/10 p-4 text-sm text-down">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <KpiCard
          label="Website visits this week"
          value={visits ? formatNumber(visits.thisWeek) : "—"}
          percentChange={visits?.percentChange ?? null}
          error={visitsError}
        />
        <KpiCard
          label="Ad spend this week"
          value={spend ? formatCurrency(spend.thisWeek, spend.currency) : "—"}
          percentChange={spend?.percentChange ?? null}
          error={spendError}
        />
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-panel p-6">
        <div className="mb-4 text-sm font-medium text-muted">
          Website visits — last 30 days
        </div>
        {loading && !data ? (
          <div className="flex h-72 items-center justify-center text-sm text-muted">
            Loading…
          </div>
        ) : (
          <VisitsChart daily={visits?.daily ?? []} />
        )}
      </div>
    </main>
  );
}
