export type MetricsResponse = {
  generatedAt: string;
  visits:
    | {
        thisWeek: number;
        lastWeek: number;
        percentChange: number | null;
        daily: { date: string; visits: number }[];
      }
    | { error: string };
  spend:
    | {
        thisWeek: number;
        lastWeek: number;
        percentChange: number | null;
        currency: string;
      }
    | { error: string };
};
