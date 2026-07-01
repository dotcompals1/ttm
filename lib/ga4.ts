import { BetaAnalyticsDataClient } from "@google-analytics/data";
import { getWeekRanges } from "./dates";

export type VisitsData = {
  thisWeek: number;
  lastWeek: number;
  daily: { date: string; visits: number }[];
};

function getClient(): BetaAnalyticsDataClient {
  const clientEmail = process.env.GA4_CLIENT_EMAIL;
  const privateKey = process.env.GA4_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!clientEmail || !privateKey) {
    throw new Error(
      "Missing GA4_CLIENT_EMAIL / GA4_PRIVATE_KEY environment variables"
    );
  }

  return new BetaAnalyticsDataClient({
    credentials: { client_email: clientEmail, private_key: privateKey },
  });
}

export async function fetchVisitsData(): Promise<VisitsData> {
  const propertyId = process.env.GA4_PROPERTY_ID;
  if (!propertyId) {
    throw new Error("Missing GA4_PROPERTY_ID environment variable");
  }

  const client = getClient();
  const { thisWeek, lastWeek, last30Days } = getWeekRanges();

  const [compareReport] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [
      { startDate: thisWeek.startDate, endDate: thisWeek.endDate, name: "thisWeek" },
      { startDate: lastWeek.startDate, endDate: lastWeek.endDate, name: "lastWeek" },
    ],
    metrics: [{ name: "sessions" }],
  });

  let weekVisits = 0;
  let lastWeekVisits = 0;
  for (const row of compareReport.rows ?? []) {
    const rangeName = row.dimensionValues?.[0]?.value;
    const value = Number(row.metricValues?.[0]?.value ?? 0);
    if (rangeName === "thisWeek") weekVisits = value;
    if (rangeName === "lastWeek") lastWeekVisits = value;
  }

  const [dailyReport] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: last30Days.startDate, endDate: last30Days.endDate }],
    dimensions: [{ name: "date" }],
    metrics: [{ name: "sessions" }],
    orderBys: [{ dimension: { dimensionName: "date" } }],
  });

  const daily = (dailyReport.rows ?? []).map((row) => {
    const raw = row.dimensionValues?.[0]?.value ?? "";
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
    return { date: formatted, visits: Number(row.metricValues?.[0]?.value ?? 0) };
  });

  return { thisWeek: weekVisits, lastWeek: lastWeekVisits, daily };
}
