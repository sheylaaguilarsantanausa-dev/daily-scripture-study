import { useState, useEffect, useCallback } from 'react';

interface ReadingPosition {
  dayNumber: number;
  verseIndex: number;
  reference: string;
  timestamp: number;
}

const STORAGE_KEY = 'bible-reading-position';

export const useReadingPosition = () => {
  const [lastPosition, setLastPosition] = useState<ReadingPosition | null>(null);

  // Load position from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setLastPosition(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading reading position:', error);
    }
  }, []);

  const savePosition = useCallback((dayNumber: number, verseIndex: number, reference: string) => {
    const position: ReadingPosition = {
      dayNumber,
      verseIndex,
      reference,
      timestamp: Date.now()
    };
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(position));
      setLastPosition(position);
    } catch (error) {
      console.error('Error saving reading position:', error);
    }
  }, []);

  const clearPosition = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setLastPosition(null);
    } catch (error) {
      console.error('Error clearing reading position:', error);
    }
  }, []);

  return {
    lastPosition,
    savePosition,
    clearPosition
  };
};
