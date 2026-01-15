import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface BibleReference {
  reference: string;
  context: string;
}

interface SynonymResult {
  word: string;
  synonyms: string[];
  definition: string;
  biblicalMeaning: string;
  references: BibleReference[];
}

export const useSynonymLookup = (language: 'en' | 'pt') => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SynonymResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lookupSynonym = useCallback(async (word: string) => {
    if (!word.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('bible-ai', {
        body: {
          type: 'synonym-lookup',
          word: word.toLowerCase().replace(/[^\w\s]/gi, ''),
          language
        }
      });

      if (fnError) throw fnError;

      if (data?.synonyms) {
        setResult({
          word: word,
          synonyms: data.synonyms,
          definition: data.definition || '',
          biblicalMeaning: data.biblicalMeaning || '',
          references: data.references || []
        });
      }
    } catch (err) {
      console.error('Synonym lookup error:', err);
      setError(language === 'en' ? 'Failed to find synonyms' : 'Falha ao encontrar sinônimos');
    } finally {
      setLoading(false);
    }
  }, [language]);

  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    loading,
    result,
    error,
    lookupSynonym,
    clearResult
  };
};
