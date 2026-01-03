import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Character {
  name: string;
  verses: number[];
}

export const useBibleAI = () => {
  const [summary, setSummary] = useState<string | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingCharacters, setLoadingCharacters] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSummary = useCallback(async (text: string, reference: string, language: string) => {
    setLoadingSummary(true);
    setError(null);
    
    try {
      const { data, error: fnError } = await supabase.functions.invoke('bible-ai', {
        body: { type: 'summary', text, reference, language },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);
      
      setSummary(data.result);
    } catch (err) {
      console.error('Error generating summary:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate summary');
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  const extractCharacters = useCallback(async (text: string, language: string) => {
    setLoadingCharacters(true);
    setError(null);
    
    try {
      const { data, error: fnError } = await supabase.functions.invoke('bible-ai', {
        body: { type: 'characters', text, reference: '', language },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);
      
      // Parse the JSON response
      const result = data.result;
      try {
        // Try to extract JSON from the response
        const jsonMatch = result.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          setCharacters(parsed);
        } else {
          setCharacters([]);
        }
      } catch {
        console.error('Failed to parse characters JSON:', result);
        setCharacters([]);
      }
    } catch (err) {
      console.error('Error extracting characters:', err);
      setError(err instanceof Error ? err.message : 'Failed to extract characters');
    } finally {
      setLoadingCharacters(false);
    }
  }, []);

  const reset = useCallback(() => {
    setSummary(null);
    setCharacters([]);
    setError(null);
  }, []);

  return {
    summary,
    characters,
    loadingSummary,
    loadingCharacters,
    error,
    generateSummary,
    extractCharacters,
    reset,
  };
};
