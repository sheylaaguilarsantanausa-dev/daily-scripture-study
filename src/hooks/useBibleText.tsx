import { useState, useEffect, useCallback } from 'react';
import type { ReadingPassage } from '@/data/readingPlan';
import { fetchBibleChapters, type BibleChapter } from '@/lib/bibleText';

export const useBibleText = (passages: ReadingPassage[], language: 'en' | 'pt') => {
  const [text, setText] = useState('');
  const [chaptersData, setChaptersData] = useState<BibleChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(previous => previous + 1), []);
  const passagesKey = JSON.stringify(passages);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setText('');
    setChaptersData([]);
    const requestedPassages: ReadingPassage[] = JSON.parse(passagesKey);
    if (requestedPassages.length === 0) {
      setLoading(false);
      return () => controller.abort();
    }
    fetchBibleChapters(requestedPassages, language, controller.signal)
      .then(chapters => {
        if (controller.signal.aborted) return;
        setChaptersData(chapters);
        setText(chapters.map(chapter => `**${chapter.bookName} ${chapter.chapter}**\n\n${chapter.verses.map(verse => `**${verse.verse}** ${verse.text}`).join(' ')}`).join('\n\n'));
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(language === 'pt'
          ? 'Não foi possível carregar o texto bíblico completo. Verifique sua conexão e tente novamente.'
          : 'Unable to load the complete Bible text. Check your connection and try again.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [passagesKey, language, attempt]);

  return { text, chapters: chaptersData, loading, error, retry };
};
