import { useState, useCallback, useEffect } from 'react';

interface Highlight {
  verseReference: string;
  color: string;
  createdAt: string;
}

export const highlightColorLabels: Record<string, { en: string; pt: string }> = {
  yellow: { en: 'Yellow', pt: 'Amarelo' },
  green: { en: 'Green', pt: 'Verde' },
  blue: { en: 'Blue', pt: 'Azul' },
  pink: { en: 'Pink', pt: 'Rosa' },
  purple: { en: 'Purple', pt: 'Roxo' },
};

const HIGHLIGHT_COLORS = [
  { name: 'yellow', class: 'bg-yellow-200 dark:bg-yellow-800/50' },
  { name: 'green', class: 'bg-green-200 dark:bg-green-800/50' },
  { name: 'blue', class: 'bg-blue-200 dark:bg-blue-800/50' },
  { name: 'pink', class: 'bg-pink-200 dark:bg-pink-800/50' },
  { name: 'purple', class: 'bg-purple-200 dark:bg-purple-800/50' },
];

export const useTextHighlight = (dayNumber: number) => {
  const [highlights, setHighlights] = useState<Map<string, string>>(new Map());
  const [selectedColor, setSelectedColor] = useState('yellow');

  // Load highlights from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(`highlights_day_${dayNumber}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setHighlights(new Map(Object.entries(parsed)));
      } catch (e) {
        console.error('Failed to load highlights:', e);
      }
    }
  }, [dayNumber]);

  // Save highlights to localStorage
  const saveHighlights = useCallback((newHighlights: Map<string, string>) => {
    const obj = Object.fromEntries(newHighlights);
    localStorage.setItem(`highlights_day_${dayNumber}`, JSON.stringify(obj));
  }, [dayNumber]);

  const toggleHighlight = useCallback((verseReference: string) => {
    setHighlights(prev => {
      const newHighlights = new Map(prev);
      if (newHighlights.has(verseReference)) {
        newHighlights.delete(verseReference);
      } else {
        newHighlights.set(verseReference, selectedColor);
      }
      saveHighlights(newHighlights);
      return newHighlights;
    });
  }, [selectedColor, saveHighlights]);

  const changeHighlightColor = useCallback((verseReference: string, color: string) => {
    setHighlights(prev => {
      const newHighlights = new Map(prev);
      if (newHighlights.has(verseReference)) {
        newHighlights.set(verseReference, color);
        saveHighlights(newHighlights);
      }
      return newHighlights;
    });
  }, [saveHighlights]);

  const getHighlightClass = useCallback((verseReference: string) => {
    const color = highlights.get(verseReference);
    if (!color) return '';
    const colorConfig = HIGHLIGHT_COLORS.find(c => c.name === color);
    return colorConfig?.class || '';
  }, [highlights]);

  const isHighlighted = useCallback((verseReference: string) => {
    return highlights.has(verseReference);
  }, [highlights]);

  const clearAllHighlights = useCallback(() => {
    setHighlights(new Map());
    localStorage.removeItem(`highlights_day_${dayNumber}`);
  }, [dayNumber]);

  return {
    highlights,
    selectedColor,
    setSelectedColor,
    toggleHighlight,
    changeHighlightColor,
    getHighlightClass,
    isHighlighted,
    clearAllHighlights,
    availableColors: HIGHLIGHT_COLORS
  };
};
