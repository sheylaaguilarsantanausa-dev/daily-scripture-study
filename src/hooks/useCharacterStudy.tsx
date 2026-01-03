import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { bibleCharacters, BibleCharacter } from '@/data/bibleCharacters';
import { useProfile } from './useProfile';

interface CharacterVerse {
  book: string;
  chapter: number;
  verse: number;
  text: string;
  reference: string;
  context?: string;
}

export const useCharacterStudy = () => {
  const { language } = useProfile();
  const [verses, setVerses] = useState<CharacterVerse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVersesForCharacter = useCallback(async (character: BibleCharacter) => {
    setLoading(true);
    setError(null);
    setVerses([]);

    try {
      // Fetch verses from bible-api.com using search
      // We'll search for key passages about the character
      const allVerses: CharacterVerse[] = [];
      
      // Use the AI edge function to get character verses
      const { data, error: fnError } = await supabase.functions.invoke('bible-ai', {
        body: {
          type: 'character-verses',
          characterName: character.name,
          searchTerms: character.searchTerms,
          language
        }
      });

      if (fnError) throw fnError;

      if (data?.verses) {
        setVerses(data.verses);
      }
    } catch (err) {
      console.error('Error fetching character verses:', err);
      setError(language === 'en' 
        ? 'Failed to load verses. Please try again.' 
        : 'Falha ao carregar versículos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, [language]);

  return {
    verses,
    loading,
    error,
    fetchVersesForCharacter,
    characters: bibleCharacters
  };
};
