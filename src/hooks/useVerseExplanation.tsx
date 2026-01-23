import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ExplanationCache {
  [reference: string]: string;
}

interface VisibilityState {
  [reference: string]: boolean;
}

export const useVerseExplanation = (language: 'en' | 'pt') => {
  const [explanations, setExplanations] = useState<ExplanationCache>({});
  const [visibleExplanations, setVisibleExplanations] = useState<VisibilityState>({});
  const [loadingReference, setLoadingReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const explainVerse = useCallback(async (verseText: string, reference: string) => {
    // Return cached explanation if available
    if (explanations[reference]) {
      return explanations[reference];
    }

    setLoadingReference(reference);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('bible-ai', {
        body: {
          type: 'verse-explanation',
          text: verseText,
          reference,
          language
        },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      const explanation = data.explanation || '';
      setExplanations(prev => ({ ...prev, [reference]: explanation }));
      setVisibleExplanations(prev => ({ ...prev, [reference]: true }));
      return explanation;
    } catch (err) {
      console.error('Error explaining verse:', err);
      setError(err instanceof Error ? err.message : 'Failed to explain verse');
      return null;
    } finally {
      setLoadingReference(null);
    }
  }, [explanations, language]);

  const toggleExplanation = useCallback(async (verseText: string, reference: string) => {
    // If we already have the explanation, just toggle visibility
    if (explanations[reference]) {
      setVisibleExplanations(prev => ({ ...prev, [reference]: !prev[reference] }));
      return explanations[reference];
    }
    
    // Otherwise, fetch it and show it
    return explainVerse(verseText, reference);
  }, [explanations, explainVerse]);

  const getExplanation = useCallback((reference: string) => {
    // Only return explanation if it's visible
    if (visibleExplanations[reference]) {
      return explanations[reference] || null;
    }
    return null;
  }, [explanations, visibleExplanations]);

  const isExplanationVisible = useCallback((reference: string) => {
    return !!visibleExplanations[reference] && !!explanations[reference];
  }, [explanations, visibleExplanations]);

  const isLoading = useCallback((reference: string) => {
    return loadingReference === reference;
  }, [loadingReference]);

  const clearExplanations = useCallback(() => {
    setExplanations({});
    setVisibleExplanations({});
    setError(null);
  }, []);

  return {
    explainVerse,
    toggleExplanation,
    getExplanation,
    isExplanationVisible,
    isLoading,
    error,
    clearExplanations
  };
};
