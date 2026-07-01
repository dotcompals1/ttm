function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

export type DateRange = { startDate: string; endDate: string };

export type WeekRanges = {
  thisWeek: DateRange;
  lastWeek: DateRange;
  last30Days: DateRange;
};

/**
 * "This week" = trailing 7 days ending today (inclusive).
 * "Last week" = the 7 days immediately before that.
 * Computed fresh against the current server date on every call.
 */
export function getWeekRanges(): WeekRanges {
  const today = toISODate(daysAgo(0));
  const thisWeekStart = toISODate(daysAgo(6));
  const lastWeekEnd = toISODate(daysAgo(7));
  const lastWeekStart = toISODate(daysAgo(13));
  const last30Start = toISODate(daysAgo(29));

  return {
    thisWeek: { startDate: thisWeekStart, endDate: today },
    lastWeek: { startDate: lastWeekStart, endDate: lastWeekEnd },
    last30Days: { startDate: last30Start, endDate: today },
  };
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }
  return ((current - previous) / previous) * 100;
}
