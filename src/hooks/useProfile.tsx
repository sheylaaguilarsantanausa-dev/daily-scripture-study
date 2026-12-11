import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

type Language = 'en' | 'pt';
type ReadingPlanType = 'straight' | 'chronological';

interface Profile {
  id: string;
  preferred_language: Language;
  reading_plan_type: ReadingPlanType;
  character_study: string | null;
}

export const useProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
    } else {
      setProfile(null);
      setLoading(false);
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        localStorage.setItem('bible-language', data.preferred_language);
        setProfile({
          id: data.id,
          preferred_language: data.preferred_language as Language,
          reading_plan_type: (data.reading_plan_type || 'straight') as ReadingPlanType,
          character_study: data.character_study || null
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLanguage = async (language: Language) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ preferred_language: language })
        .eq('id', user.id);

      if (error) throw error;
      localStorage.setItem('bible-language', language);
      setProfile(prev => prev ? { ...prev, preferred_language: language } : null);
    } catch (error) {
      console.error('Error updating language:', error);
    }
  };

  const updateReadingPlanType = async (planType: ReadingPlanType) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ reading_plan_type: planType })
        .eq('id', user.id);

      if (error) throw error;
      setProfile(prev => prev ? { ...prev, reading_plan_type: planType } : null);
    } catch (error) {
      console.error('Error updating reading plan type:', error);
    }
  };

  const updateCharacterStudy = async (characterId: string | null) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ character_study: characterId })
        .eq('id', user.id);

      if (error) throw error;
      setProfile(prev => prev ? { ...prev, character_study: characterId } : null);
    } catch (error) {
      console.error('Error updating character study:', error);
    }
  };

  return {
    profile,
    loading,
    updateLanguage,
    updateReadingPlanType,
    updateCharacterStudy,
    language: profile?.preferred_language || (localStorage.getItem('bible-language') === 'pt' ? 'pt' : 'en'),
    readingPlanType: profile?.reading_plan_type || 'straight',
    characterStudy: profile?.character_study || null
  };
};
