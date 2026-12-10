import { readingPlan, type DailyReading } from './readingPlan';
import { chronologicalPlan } from './chronologicalPlan';

export const getSelectedReading = (day: number, planType: 'straight' | 'chronological'): DailyReading | undefined =>
  (planType === 'chronological' ? chronologicalPlan : readingPlan).find(reading => reading.day === day);

export const getReadingPassages = (reading: DailyReading | undefined) =>
  reading ? reading.passages ?? [{ book: reading.book, chapters: reading.chapters }] : [];
export const getNextReadingDay = (completed: ReadonlySet<number>): number => {
  for (let day = 1; day <= 365; day++) if (!completed.has(day)) return day;
  return 365;
};

export const getCalendarMonth = (year: number, month: number) => {
  const start = new Date(Date.UTC(year, 0, 1));
  const first = new Date(Date.UTC(year, month, 1));
  return { offset: first.getUTCDay(), days: new Date(Date.UTC(year, month + 1, 0)).getUTCDate(), start: Math.round((first.getTime() - start.getTime()) / 86400000) + 1 };
};
