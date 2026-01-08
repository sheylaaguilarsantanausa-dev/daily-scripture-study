import { useState, useCallback, useEffect, useRef } from 'react';

interface UseBibleReaderProps {
  language: 'en' | 'pt';
}

export const useBibleReader = ({ language }: UseBibleReaderProps) => {
  const [isReading, setIsReading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [isSupported, setIsSupported] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const versesRef = useRef<{ text: string; reference: string }[]>([]);

  useEffect(() => {
    setIsSupported('speechSynthesis' in window);
  }, []);

  const getVoice = useCallback(() => {
    const voices = window.speechSynthesis.getVoices();
    const langCode = language === 'pt' ? 'pt' : 'en';
    
    // Try to find a voice for the specified language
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

    // Stop any current reading
    window.speechSynthesis.cancel();
    
    versesRef.current = verses;
    setCurrentVerseIndex(0);
    setIsReading(true);
    setIsPaused(false);

    const readNextVerse = (index: number) => {
      if (index >= verses.length) {
        setIsReading(false);
        setCurrentVerseIndex(0);
        return;
      }

      const verse = verses[index];
      const utterance = new SpeechSynthesisUtterance(verse.text);
      utteranceRef.current = utterance;

      // Set voice
      const voice = getVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = language === 'pt' ? 'pt-BR' : 'en-US';
      }

      // Set speech parameters
      utterance.rate = 0.9;
      utterance.pitch = 1;

      utterance.onstart = () => {
        setCurrentVerseIndex(index);
      };

      utterance.onend = () => {
        if (!isPaused) {
          readNextVerse(index + 1);
        }
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setIsReading(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    // Wait for voices to load if needed
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        readNextVerse(0);
      }, { once: true });
    } else {
      readNextVerse(0);
    }
  }, [isSupported, language, getVoice, isPaused]);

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
  }, []);

  const skipToVerse = useCallback((index: number) => {
    if (index >= 0 && index < versesRef.current.length) {
      window.speechSynthesis.cancel();
      setCurrentVerseIndex(index);
      
      if (isReading) {
        const verses = versesRef.current.slice(index);
        versesRef.current = verses;
        
        // Restart reading from the new verse
        const readNextVerse = (i: number) => {
          if (i >= verses.length) {
            setIsReading(false);
            setCurrentVerseIndex(0);
            return;
          }

          const verse = verses[i];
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
            setCurrentVerseIndex(index + i);
          };

          utterance.onend = () => {
            readNextVerse(i + 1);
          };

          window.speechSynthesis.speak(utterance);
        };

        readNextVerse(0);
      }
    }
  }, [isReading, getVoice, language]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return {
    isReading,
    isPaused,
    currentVerseIndex,
    isSupported,
    readVerses,
    pause,
    resume,
    stop,
    skipToVerse
  };
};
