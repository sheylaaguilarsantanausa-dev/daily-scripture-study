import type { ReadingPassage } from '../data/readingPlan';
import { apiBookId } from '../../supabase/functions/_shared/bibleSource';

export interface BibleChapter {
  book: string;
  bookName: string;
  chapter: number;
  verses: { verse: number; text: string }[];
}

// Scripture comes only from the licensed Bible API, never generated text.
export async function fetchBibleChapters(passages: ReadingPassage[], language: 'en' | 'pt', signal?: AbortSignal): Promise<BibleChapter[]> {
  const chapters: BibleChapter[] = [];
  for (const passage of passages) {
    for (const chapter of passage.chapters) {
      const translation = language === 'pt' ? 'blivre' : 'kjv';
      const response = await fetch(`https://bible-api.com/data/${translation}/${encodeURIComponent(apiBookId(passage.book))}/${chapter}`, { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(20000)]) : AbortSignal.timeout(20000) });
      if (!response.ok) throw new Error(`Unable to load ${passage.book} ${chapter}`);
      const data = await response.json();
      if (!Array.isArray(data.verses) || data.verses.length === 0 || data.verses.some((verse: { text?: string; verse?: number }) => typeof verse.text !== 'string' || !verse.text.trim() || !Number.isInteger(verse.verse))) {
        throw new Error(`Missing Bible text: ${passage.book} ${chapter}`);
      }
      chapters.push({ book: passage.book, bookName: data.verses[0].book || passage.book, chapter, verses: data.verses.map((verse: { verse: number; text: string }) => ({ verse: verse.verse, text: verse.text.trim() })) });
    }
  }
  return chapters;
}