# Live Marketing Dashboard

A single-page dashboard: this week's website visits and ad spend as big
numbers with week-over-week % change, plus a 30-day visits line chart.
Data is fetched live, server-side, every time the page loads — nothing is
cached or pre-rendered.

## Data sources

- **Website visits** — Google Analytics 4 (Data API), `sessions` metric.
- **Ad spend** — Meta Marketing API (Graph API `insights` endpoint).
- **Email subscribers** — intentionally left out. No email platform
  (Mailchimp / Klaviyo / HubSpot) is connected yet; wire one up and this
  card can be added the same way visits/spend were.

"This week" = trailing 7 days ending today. "Last week" = the 7 days
before that. Both are recomputed on every request against the current
date, so percentages stay correct as time passes.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

### Environment variables

| Variable | Description |
| --- | --- |
| `GA4_PROPERTY_ID` | GA4 property ID (numeric). Defaults to the `chilton.solutions` property found under your connected Google account — double check this is the right property for Chilton Refrigeration's site. |
| `GA4_CLIENT_EMAIL` | Service account email with Viewer access to that GA4 property. |
| `GA4_PRIVATE_KEY` | Private key from the service account's JSON key file. |
| `META_ACCESS_TOKEN` | Long-lived Meta access token with `ads_read` on the ad account below. |
| `META_AD_ACCOUNT_ID` | Meta ad account ID. Defaults to `act_1033151884336849` (Chilton Refrigeration Pvt Ltd). |

**Getting a GA4 service account:**
1. Google Cloud Console → create/select a project → enable "Google Analytics Data API".
2. IAM & Admin → Service Accounts → create one → generate a JSON key.
3. In GA4 Admin → Property Access Management, add the service account email as a Viewer.

**Getting a Meta access token:**
1. Meta for Developers → your app → generate a User or System User token with `ads_read`.
2. Exchange it for a long-lived token (60 days) or use a System User token (doesn't expire) if you have a Business Manager.

## How it refreshes

The dashboard is a client component that calls `GET /api/metrics` on every
mount (i.e. every time you open the page), and that route is marked
`force-dynamic` with `Cache-Control: no-store`, so it always hits GA4 and
Meta fresh. There's also a manual "Refresh" button.

## Project structure

```
app/
  page.tsx              dashboard UI
  api/metrics/route.ts  server route that fetches GA4 + Meta and combines them
lib/
  ga4.ts                GA4 Data API client (weekly compare + 30-day series)
  meta.ts                Meta Graph API insights (weekly spend compare)
  dates.ts               week/30-day date range + % change math
  format.ts              number/currency/date formatting
components/
  KpiCard.tsx            big-number card with % change
  VisitsChart.tsx        30-day line chart (recharts)
```

## Notes

- If a data source's credentials are missing or the API call fails, that
  KPI card shows "Unavailable" with the error message instead of crashing
  the whole page — the other card and chart still render.
- Ad spend currency is pulled from the Meta ad account's own currency
  setting, so it's formatted correctly regardless of what currency your
  account bills in.
