import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface ExplanationCache {
  [reference: string]: string;
}

export const useVerseExplanation = (language: 'en' | 'pt') => {
  const [explanations, setExplanations] = useState<ExplanationCache>({});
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
      return explanation;
    } catch (err) {
      console.error('Error explaining verse:', err);
      setError(err instanceof Error ? err.message : 'Failed to explain verse');
      return null;
    } finally {
      setLoadingReference(null);
    }
  }, [explanations, language]);

  const getExplanation = useCallback((reference: string) => {
    return explanations[reference] || null;
  }, [explanations]);

  const isLoading = useCallback((reference: string) => {
    return loadingReference === reference;
  }, [loadingReference]);

  const clearExplanations = useCallback(() => {
    setExplanations({});
    setError(null);
  }, []);

  return {
    explainVerse,
    getExplanation,
    isLoading,
    error,
    clearExplanations
  };
};
