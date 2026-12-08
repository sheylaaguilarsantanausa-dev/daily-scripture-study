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
  const [speed, setSpeed] = useState(1.0); // 0.5 to 2.0
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const versesRef = useRef<{ text: string; reference: string }[]>([]);
  const wordsInCurrentVerse = useRef<string[]>([]);
  const speedRef = useRef(speed);

  // Keep speedRef in sync
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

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

      utterance.rate = speedRef.current;
      utterance.pitch = 1;

      // Track word boundaries using timing estimation
      let wordTimer: ReturnType<typeof setInterval> | null = null;
      const avgWordDuration = ((verse.text.length / words.length) * 60) / speedRef.current;
      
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

  // Get the current verse index for saving position before stopping
  const getCurrentVerseIndex = useCallback(() => {
    return currentVerseIndex;
  }, [currentVerseIndex]);

  const changeSpeed = useCallback((newSpeed: number) => {
    const clampedSpeed = Math.max(0.5, Math.min(2.0, newSpeed));
    setSpeed(clampedSpeed);
    
    // If currently reading, we need to restart with new speed
    if (isReading && utteranceRef.current) {
      const currentIndex = currentVerseIndex;
      window.speechSynthesis.cancel();
      
      // Restart from current verse with new speed
      const verses = versesRef.current;
      if (verses.length > 0 && currentIndex < verses.length) {
        setTimeout(() => {
          const readFromIndex = (index: number) => {
            if (index >= verses.length) {
              setIsReading(false);
              setCurrentVerseIndex(0);
              setCurrentWordIndex(-1);
              return;
            }

            const verse = verses[index];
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

            utterance.rate = clampedSpeed;
            utterance.pitch = 1;

            let wordTimer: ReturnType<typeof setInterval> | null = null;
            const avgWordDuration = ((verse.text.length / words.length) * 60) / clampedSpeed;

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
              readFromIndex(index + 1);
            };

            utterance.onerror = () => {
              if (wordTimer) clearInterval(wordTimer);
              setIsReading(false);
              setCurrentWordIndex(-1);
            };

            window.speechSynthesis.speak(utterance);
          };

          readFromIndex(currentIndex);
        }, 100);
      }
    }
  }, [isReading, currentVerseIndex, getVoice, language]);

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

          utterance.rate = speedRef.current;
          utterance.pitch = 1;

          let wordTimer: ReturnType<typeof setInterval> | null = null;
          const avgWordDuration = ((verse.text.length / words.length) * 60) / speedRef.current;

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

  // Start reading from a specific verse index (can be used when not currently reading)
  const startFromVerse = useCallback((verses: { text: string; reference: string }[], startIndex: number) => {
    if (!isSupported || verses.length === 0 || startIndex >= verses.length) return;

    window.speechSynthesis.cancel();
    
    versesRef.current = verses;
    setCurrentVerseIndex(startIndex);
    setCurrentWordIndex(-1);
    setIsReading(true);
    setIsPaused(false);

    const readFromIndex = (index: number) => {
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

      utterance.rate = speedRef.current;
      utterance.pitch = 1;

      let wordTimer: ReturnType<typeof setInterval> | null = null;
      const avgWordDuration = ((verse.text.length / words.length) * 60) / speedRef.current;
      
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
        readFromIndex(index + 1);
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
        readFromIndex(startIndex);
      }, { once: true });
    } else {
      readFromIndex(startIndex);
    }
  }, [isSupported, language, getVoice]);

  return {
    isReading,
    isPaused,
    currentVerseIndex,
    currentWordIndex,
    isSupported,
    speed,
    readVerses,
    pause,
    resume,
    stop,
    skipToVerse,
    startFromVerse,
    changeSpeed,
    getCurrentVerseIndex
  };
};
