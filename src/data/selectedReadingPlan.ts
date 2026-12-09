import { readingPlan, type DailyReading } from './readingPlan';
import { chronologicalPlan } from './chronologicalPlan';

export const getSelectedReading = (day: number, planType: 'straight' | 'chronological'): DailyReading | undefined =>
  (planType === 'chronological' ? chronologicalPlan : readingPlan).find(reading => reading.day === day);

export const getReadingPassages = (reading: DailyReading | undefined) =>
  reading ? reading.passages ?? [{ book: reading.book, chapters: reading.chapters }] : [];