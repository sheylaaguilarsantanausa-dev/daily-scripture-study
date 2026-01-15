import { useState, useCallback, useEffect } from 'react';

interface LookupHistoryItem {
  word: string;
  definition: string;
  biblicalMeaning?: string;
  synonyms: string[];
  timestamp: number;
}

const STORAGE_KEY = 'bible-word-lookup-history';
const MAX_HISTORY_ITEMS = 20;

export const useWordLookupHistory = () => {
  const [history, setHistory] = useState<LookupHistoryItem[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load word history:', e);
    }
  }, []);

  // Save to localStorage whenever history changes
  const saveHistory = useCallback((newHistory: LookupHistoryItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to save word history:', e);
    }
  }, []);

  const addToHistory = useCallback((item: Omit<LookupHistoryItem, 'timestamp'>) => {
    setHistory(prev => {
      // Remove duplicate if exists
      const filtered = prev.filter(h => h.word.toLowerCase() !== item.word.toLowerCase());
      
      // Add new item at the beginning
      const newHistory = [
        { ...item, timestamp: Date.now() },
        ...filtered
      ].slice(0, MAX_HISTORY_ITEMS);
      
      saveHistory(newHistory);
      return newHistory;
    });
  }, [saveHistory]);

  const removeFromHistory = useCallback((word: string) => {
    setHistory(prev => {
      const newHistory = prev.filter(h => h.word.toLowerCase() !== word.toLowerCase());
      saveHistory(newHistory);
      return newHistory;
    });
  }, [saveHistory]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getFromHistory = useCallback((word: string): LookupHistoryItem | undefined => {
    return history.find(h => h.word.toLowerCase() === word.toLowerCase());
  }, [history]);

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
    getFromHistory
  };
};
