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

interface CharacterTopic {
  title: string;
  summary: string;
  category: string;
}

interface FamilyMember {
  name: string;
  relationship: string;
  description: string;
  isInBible: boolean;
}

interface GenealogyData {
  parents: FamilyMember[];
  spouse: FamilyMember[];
  children: FamilyMember[];
  siblings: FamilyMember[];
  ancestors: FamilyMember[];
  descendants: FamilyMember[];
}

export const useCharacterStudy = () => {
  const { language } = useProfile();
  const [verses, setVerses] = useState<CharacterVerse[]>([]);
  const [biography, setBiography] = useState<string>('');
  const [topics, setTopics] = useState<CharacterTopic[]>([]);
  const [genealogy, setGenealogy] = useState<GenealogyData>({
    parents: [], spouse: [], children: [], siblings: [], ancestors: [], descendants: []
  });
  const [apocryphalInfo, setApocryphalInfo] = useState<string>('');
  const [apocryphalLoading, setApocryphalLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVersesForCharacter = useCallback(async (character: BibleCharacter) => {
    setLoading(true);
    setError(null);
    setVerses([]);
    setBiography('');
    setTopics([]);
    setGenealogy({ parents: [], spouse: [], children: [], siblings: [], ancestors: [], descendants: [] });
    setApocryphalInfo('');

    try {
      // Use the AI edge function to get character verses and biography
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
      if (data?.biography) {
        setBiography(data.biography);
      }
      if (data?.topics) {
        setTopics(data.topics);
      }
      if (data?.genealogy) {
        setGenealogy(data.genealogy);
      }
    } catch (err) {
      console.error('Error fetching character data:', err);
      setError(language === 'en' 
        ? 'Failed to load character study. Please try again.' 
        : 'Falha ao carregar estudo do personagem. Tente novamente.');
    } finally {
    setLoading(false);
    }
  }, [language]);

  const fetchApocryphalInfo = useCallback(async (characterName: string) => {
    setApocryphalLoading(true);
    try {
      const { data, error: fnError } = await supabase.functions.invoke('bible-ai', {
        body: {
          type: 'apocryphal-character',
          characterName,
          language
        }
      });

      if (fnError) throw fnError;
      if (data?.apocryphalInfo) {
        setApocryphalInfo(data.apocryphalInfo);
      }
    } catch (err) {
      console.error('Error fetching apocryphal info:', err);
    } finally {
      setApocryphalLoading(false);
    }
  }, [language]);

  return {
    verses,
    biography,
    topics,
    genealogy,
    apocryphalInfo,
    apocryphalLoading,
    loading,
    error,
    fetchVersesForCharacter,
    fetchApocryphalInfo,
    characters: bibleCharacters
  };
};
