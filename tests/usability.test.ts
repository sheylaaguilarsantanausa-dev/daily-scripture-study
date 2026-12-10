import { expect, test } from 'bun:test';
import { getNextReadingDay, getCalendarMonth } from '../src/data/selectedReadingPlan';
test('new readers start on Day 1 independently of the date', () => { expect(getNextReadingDay(new Set())).toBe(1); });
test('continue with the first unfinished day', () => { expect(getNextReadingDay(new Set([1, 2, 4]))).toBe(3); });
test('calendar dates align with weekdays', () => { expect(getCalendarMonth(2026, 11)).toEqual({offset: 2, days: 31, start: 335}); });
