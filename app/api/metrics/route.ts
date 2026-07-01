import { NextResponse } from "next/server";
import { fetchVisitsData } from "@/lib/ga4";
import { fetchSpendData } from "@/lib/meta";
import { percentChange } from "@/lib/dates";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type MetricResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function safe<T>(fn: () => Promise<T>): Promise<MetricResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function GET() {
  const [visits, spend] = await Promise.all([
    safe(fetchVisitsData),
    safe(fetchSpendData),
  ]);

  const payload = {
    generatedAt: new Date().toISOString(),
    visits: visits.ok
      ? {
          thisWeek: visits.data.thisWeek,
          lastWeek: visits.data.lastWeek,
          percentChange: percentChange(visits.data.thisWeek, visits.data.lastWeek),
          daily: visits.data.daily,
        }
      : { error: visits.error },
    spend: spend.ok
      ? {
          thisWeek: spend.data.thisWeek,
          lastWeek: spend.data.lastWeek,
          percentChange: percentChange(spend.data.thisWeek, spend.data.lastWeek),
          currency: spend.data.currency,
        }
      : { error: spend.error },
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
