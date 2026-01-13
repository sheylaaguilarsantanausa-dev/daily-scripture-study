import { useState, useCallback, useEffect, useRef } from 'react';

interface UseBibleReaderEnhancedProps {
  language: 'en' | 'pt';
}

interface WordPosition {
  verseIndex: number;
  wordIndex: number;
}

export const useBibleReaderEnhanced = ({ language }: UseBibleReaderEnhancedProps) => {
  const [isReading, setIsReading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const [isSupported, setIsSupported] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const versesRef = useRef<{ text: string; reference: string }[]>([]);
  const wordsInCurrentVerse = useRef<string[]>([]);

  useEffect(() => {
    setIsSupported('speechSynthesis' in window);
  }, []);

  const getVoice = useCallback(() => {
    const voices = window.speechSynthesis.getVoices();
    const langCode = language === 'pt' ? 'pt' : 'en';
    
    let voice = voices.find(v => v.lang.startsWith(langCode) && v.localService);
    if (!voice) {
      voice = voices.find(v => v.lang.startsWith(langCode));
    }
    if (!voice && voices.length > 0) {
      voice = voices[0];
    }
    return voice;
  }, [language]);

  const readVerses = useCallback((verses: { text: string; reference: string }[]) => {
    if (!isSupported || verses.length === 0) return;

    window.speechSynthesis.cancel();
    
    versesRef.current = verses;
    setCurrentVerseIndex(0);
    setCurrentWordIndex(-1);
    setIsReading(true);
    setIsPaused(false);

    const readNextVerse = (index: number) => {
      if (index >= verses.length) {
        setIsReading(false);
        setCurrentVerseIndex(0);
        setCurrentWordIndex(-1);
        return;
      }

      const verse = verses[index];
      const words = verse.text.split(/\s+/);
      wordsInCurrentVerse.current = words;
      
      const utterance = new SpeechSynthesisUtterance(verse.text);
      utteranceRef.current = utterance;

      const voice = getVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = language === 'pt' ? 'pt-BR' : 'en-US';
      }

      utterance.rate = 0.9;
      utterance.pitch = 1;

      utterance.onstart = () => {
        setCurrentVerseIndex(index);
        setCurrentWordIndex(0);
      };

      // Track word boundaries using timing estimation
      let wordTimer: NodeJS.Timeout | null = null;
      const avgWordDuration = (verse.text.length / words.length) * 60; // Rough estimate in ms
      
      utterance.onstart = () => {
        setCurrentVerseIndex(index);
        setCurrentWordIndex(0);
        
        let currentWord = 0;
        wordTimer = setInterval(() => {
          currentWord++;
          if (currentWord < words.length) {
            setCurrentWordIndex(currentWord);
          }
        }, avgWordDuration);
      };

      utterance.onend = () => {
        if (wordTimer) clearInterval(wordTimer);
        setCurrentWordIndex(-1);
        readNextVerse(index + 1);
      };

      utterance.onerror = (event) => {
        if (wordTimer) clearInterval(wordTimer);
        console.error('Speech synthesis error:', event);
        setIsReading(false);
        setCurrentWordIndex(-1);
      };

      window.speechSynthesis.speak(utterance);
    };

    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        readNextVerse(0);
      }, { once: true });
    } else {
      readNextVerse(0);
    }
  }, [isSupported, language, getVoice]);

  const pause = useCallback(() => {
    if (isReading && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isReading, isPaused]);

  const resume = useCallback(() => {
    if (isReading && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [isReading, isPaused]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsReading(false);
    setIsPaused(false);
    setCurrentVerseIndex(0);
    setCurrentWordIndex(-1);
  }, []);

  const skipToVerse = useCallback((index: number) => {
    if (index >= 0 && index < versesRef.current.length) {
      window.speechSynthesis.cancel();
      setCurrentVerseIndex(index);
      setCurrentWordIndex(-1);
      
      if (isReading) {
        const verses = versesRef.current;
        
        const readNextVerse = (i: number) => {
          const actualIndex = index + i;
          if (actualIndex >= verses.length) {
            setIsReading(false);
            setCurrentVerseIndex(0);
            setCurrentWordIndex(-1);
            return;
          }

          const verse = verses[actualIndex];
          const words = verse.text.split(/\s+/);
          const utterance = new SpeechSynthesisUtterance(verse.text);
          utteranceRef.current = utterance;

          const voice = getVoice();
          if (voice) {
            utterance.voice = voice;
            utterance.lang = voice.lang;
          } else {
            utterance.lang = language === 'pt' ? 'pt-BR' : 'en-US';
          }

          utterance.rate = 0.9;
          utterance.pitch = 1;

          let wordTimer: NodeJS.Timeout | null = null;
          const avgWordDuration = (verse.text.length / words.length) * 60;

          utterance.onstart = () => {
            setCurrentVerseIndex(actualIndex);
            setCurrentWordIndex(0);
            
            let currentWord = 0;
            wordTimer = setInterval(() => {
              currentWord++;
              if (currentWord < words.length) {
                setCurrentWordIndex(currentWord);
              }
            }, avgWordDuration);
          };

          utterance.onend = () => {
            if (wordTimer) clearInterval(wordTimer);
            setCurrentWordIndex(-1);
            readNextVerse(i + 1);
          };

          window.speechSynthesis.speak(utterance);
        };

        readNextVerse(0);
      }
    }
  }, [isReading, getVoice, language]);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return {
    isReading,
    isPaused,
    currentVerseIndex,
    currentWordIndex,
    isSupported,
    readVerses,
    pause,
    resume,
    stop,
    skipToVerse
  };
};
