export type Badge = { label: string; tier: string; glyph: string; count: number };

export type BoardEntry = {
  id: string;
  name: string;
  doneToday: number;
  doneWeek: number;
  doneMonth: number;
  doneYear: number;
  hoursMonth: number;
  avgPerDay: number;
  inWorkNow: number;
  overdueCount: number;
  payout: number;
  badges: Badge[];
};
