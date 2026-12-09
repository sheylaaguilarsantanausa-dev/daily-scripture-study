import { afterEach, expect, test } from 'bun:test';
import { getSelectedReading, getReadingPassages } from '../src/data/selectedReadingPlan';
import { fetchBibleChapters } from '../src/lib/bibleText';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

test('selected traditional and chronological plans resolve different day 18 readings', () => {
  expect(getSelectedReading(18, 'straight')?.book).toBe('Exodus');
  expect(getSelectedReading(18, 'chronological')?.book).toBe('Job');
});

for (const [day, expected] of [
  [350, [{ book: '2 John', chapters: [1] }, { book: '3 John', chapters: [1] }]],
  [360, [{ book: 'Isaiah', chapters: [53] }, { book: 'John', chapters: [3] }]],
  [361, [{ book: 'Romans', chapters: [8] }, { book: '1 Corinthians', chapters: [13] }]],
] as const) {
  test(`chronological day ${day} loads every announced book and chapter`, async () => {
    const passages = getReadingPassages(getSelectedReading(day, 'chronological'));
    expect(passages).toEqual(expected);
    const urls: string[] = [];
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      urls.push(String(input));
      return Response.json({ verses: [{ verse: 1, text: 'Texto da fonte bíblica.' }] });
    }) as typeof fetch;
    const chapters = await fetchBibleChapters(passages, 'pt');
    expect(chapters.map(chapter => ({ book: chapter.book, chapters: [chapter.chapter] }))).toEqual(expected);
    expect(urls.length).toBe(2);
    expect(urls.every(url => url.startsWith('https://bible-api.com/data/blivre/'))).toBe(true);
  });
}

test('Portuguese references use stable book IDs with blivre, English keeps KJV', async () => {
  const urls: string[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    urls.push(String(input));
    return Response.json({ verses: [{ verse: 1, text: 'Texto da fonte.' }] });
  }) as typeof fetch;
  await fetchBibleChapters([{ book: 'Genesis', chapters: [1] }, { book: 'Psalms', chapters: [23] }, { book: 'Hebrews', chapters: [1] }], 'pt');
  expect(urls).toEqual(['https://bible-api.com/data/blivre/GEN/1', 'https://bible-api.com/data/blivre/PSA/23', 'https://bible-api.com/data/blivre/HEB/1']);
  await fetchBibleChapters([{ book: 'Genesis', chapters: [1] }], 'en');
  expect(urls[3]).toBe('https://bible-api.com/data/kjv/GEN/1');
});

test('empty successful responses are failures rather than blank readings', async () => {
  globalThis.fetch = (async () => Response.json({ verses: [] })) as typeof fetch;
  await expect(fetchBibleChapters([{ book: 'Genesis', chapters: [1] }], 'pt')).rejects.toThrow('Missing Bible text');
});

test('a missing second passage fails the whole reading and a fresh attempt can recover', async () => {
  let requests = 0;
  globalThis.fetch = (async () => ++requests === 2 ? new Response('', { status: 503 }) : Response.json({ verses: [{ verse: 1, text: 'Texto da fonte.' }] })) as typeof fetch;
  const passages = getReadingPassages(getSelectedReading(350, 'chronological'));
  await expect(fetchBibleChapters(passages, 'pt')).rejects.toThrow('Unable to load 3 John 1');
  expect((await fetchBibleChapters(passages, 'pt')).length).toBe(2);
});