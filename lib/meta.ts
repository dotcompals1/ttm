import { getWeekRanges } from "./dates";

export type SpendData = {
  thisWeek: number;
  lastWeek: number;
  currency: string;
};

const GRAPH_VERSION = "v20.0";

export async function fetchSpendData(): Promise<SpendData> {
  const accessToken = process.env.META_ACCESS_TOKEN;
  const adAccountId = process.env.META_AD_ACCOUNT_ID;

  if (!accessToken || !adAccountId) {
    throw new Error(
      "Missing META_ACCESS_TOKEN / META_AD_ACCOUNT_ID environment variables"
    );
  }

  const accountId = adAccountId.startsWith("act_")
    ? adAccountId
    : `act_${adAccountId}`;

  const { thisWeek, lastWeek } = getWeekRanges();

  const [accountRes, insightsRes] = await Promise.all([
    fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${accountId}?fields=currency&access_token=${accessToken}`,
      { cache: "no-store" }
    ),
    fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${accountId}/insights?fields=spend&time_ranges=${encodeURIComponent(
        JSON.stringify([
          { since: thisWeek.startDate, until: thisWeek.endDate },
          { since: lastWeek.startDate, until: lastWeek.endDate },
        ])
      )}&access_token=${accessToken}`,
      { cache: "no-store" }
    ),
  ]);

  if (!accountRes.ok) {
    const body = await accountRes.text();
    throw new Error(`Meta account request failed: ${accountRes.status} ${body}`);
  }
  if (!insightsRes.ok) {
    const body = await insightsRes.text();
    throw new Error(`Meta insights request failed: ${insightsRes.status} ${body}`);
  }

  const account = (await accountRes.json()) as { currency?: string };
  const insights = (await insightsRes.json()) as {
    data?: { spend?: string; date_start: string; date_stop: string }[];
  };

  let weekSpend = 0;
  let lastWeekSpend = 0;
  for (const row of insights.data ?? []) {
    const spend = Number(row.spend ?? 0);
    if (row.date_start === thisWeek.startDate) weekSpend = spend;
    if (row.date_start === lastWeek.startDate) lastWeekSpend = spend;
  }

  return {
    thisWeek: weekSpend,
    lastWeek: lastWeekSpend,
    currency: account.currency ?? "USD",
  };
}
