import { useState, useEffect } from 'react';

interface BibleVerse {
  verse: number;
  text: string;
}

interface BibleChapter {
  chapter: number;
  verses: BibleVerse[];
}

interface BibleTextResult {
  text: string;
  chapters: BibleChapter[];
  loading: boolean;
  error: string | null;
}

// Map book names to bible-api.com format
const bookNameMap: Record<string, string> = {
  'Genesis': 'Genesis',
  'Exodus': 'Exodus',
  'Leviticus': 'Leviticus',
  'Numbers': 'Numbers',
  'Deuteronomy': 'Deuteronomy',
  'Joshua': 'Joshua',
  'Judges': 'Judges',
  'Ruth': 'Ruth',
  '1 Samuel': '1Samuel',
  '2 Samuel': '2Samuel',
  '1 Kings': '1Kings',
  '2 Kings': '2Kings',
  '1 Chronicles': '1Chronicles',
  '2 Chronicles': '2Chronicles',
  'Ezra': 'Ezra',
  'Nehemiah': 'Nehemiah',
  'Esther': 'Esther',
  'Job': 'Job',
  'Psalms': 'Psalms',
  'Proverbs': 'Proverbs',
  'Ecclesiastes': 'Ecclesiastes',
  'Song of Solomon': 'SongOfSolomon',
  'Isaiah': 'Isaiah',
  'Jeremiah': 'Jeremiah',
  'Lamentations': 'Lamentations',
  'Ezekiel': 'Ezekiel',
  'Daniel': 'Daniel',
  'Hosea': 'Hosea',
  'Joel': 'Joel',
  'Amos': 'Amos',
  'Obadiah': 'Obadiah',
  'Jonah': 'Jonah',
  'Micah': 'Micah',
  'Nahum': 'Nahum',
  'Habakkuk': 'Habakkuk',
  'Zephaniah': 'Zephaniah',
  'Haggai': 'Haggai',
  'Zechariah': 'Zechariah',
  'Malachi': 'Malachi',
  'Matthew': 'Matthew',
  'Mark': 'Mark',
  'Luke': 'Luke',
  'John': 'John',
  'Acts': 'Acts',
  'Romans': 'Romans',
  '1 Corinthians': '1Corinthians',
  '2 Corinthians': '2Corinthians',
  'Galatians': 'Galatians',
  'Ephesians': 'Ephesians',
  'Philippians': 'Philippians',
  'Colossians': 'Colossians',
  '1 Thessalonians': '1Thessalonians',
  '2 Thessalonians': '2Thessalonians',
  '1 Timothy': '1Timothy',
  '2 Timothy': '2Timothy',
  'Titus': 'Titus',
  'Philemon': 'Philemon',
  'Hebrews': 'Hebrews',
  'James': 'James',
  '1 Peter': '1Peter',
  '2 Peter': '2Peter',
  '1 John': '1John',
  '2 John': '2John',
  '3 John': '3John',
  'Jude': 'Jude',
  'Revelation': 'Revelation',
};

export const useBibleText = (
  book: string,
  chapters: number[],
  language: 'en' | 'pt'
): BibleTextResult => {
  const [text, setText] = useState('');
  const [chaptersData, setChaptersData] = useState<BibleChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBibleText = async () => {
      setLoading(true);
      setError(null);
      setText('');
      setChaptersData([]);

      try {
        const allChapters: BibleChapter[] = [];
        let fullText = '';

        // Use KJV for English, Almeida for Portuguese
        const translation = language === 'en' ? 'kjv' : 'almeida';
        const apiBook = bookNameMap[book] || book;

        for (const chapter of chapters) {
          const url = `https://bible-api.com/${apiBook}+${chapter}?translation=${translation}`;
          
          const response = await fetch(url);
          
          if (!response.ok) {
            throw new Error(`Failed to fetch ${book} ${chapter}`);
          }

          const data = await response.json();
          
          if (data.verses) {
            const chapterVerses: BibleVerse[] = data.verses.map((v: { verse: number; text: string }) => ({
              verse: v.verse,
              text: v.text.trim()
            }));

            allChapters.push({
              chapter,
              verses: chapterVerses
            });

            // Build full text with chapter headers
            fullText += `\n\n**${book} ${chapter}**\n\n`;
            chapterVerses.forEach((v) => {
              fullText += `**${v.verse}** ${v.text} `;
            });
          }
        }

        setChaptersData(allChapters);
        setText(fullText.trim());
      } catch (err) {
        console.error('Error fetching Bible text:', err);
        setError(err instanceof Error ? err.message : 'Failed to load Bible text');
      } finally {
        setLoading(false);
      }
    };

    if (book && chapters.length > 0) {
      fetchBibleText();
    }
  }, [book, chapters.join(','), language]);

  return { text, chapters: chaptersData, loading, error };
};
