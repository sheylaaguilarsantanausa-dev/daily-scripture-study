import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface FavoriteVerse {
  id: string;
  day_number: number;
  verse_reference: string;
  verse_text: string;
  created_at: string;
}

export const useFavoriteVerses = (dayNumber?: number) => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteVerse[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    try {
      let query = supabase
        .from('favorite_verses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (dayNumber !== undefined) {
        query = query.eq('day_number', dayNumber);
      }

      const { data, error } = await query;
      if (error) throw error;
      setFavorites(data || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  }, [user, dayNumber]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const addFavorite = async (dayNumber: number, verseReference: string, verseText: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('favorite_verses')
        .insert({
          user_id: user.id,
          day_number: dayNumber,
          verse_reference: verseReference,
          verse_text: verseText,
        })
        .select()
        .single();

      if (error) throw error;
      setFavorites(prev => [data, ...prev]);
      return data;
    } catch (error) {
      console.error('Error adding favorite:', error);
      throw error;
    }
  };

  const removeFavorite = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('favorite_verses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setFavorites(prev => prev.filter(f => f.id !== id));
    } catch (error) {
      console.error('Error removing favorite:', error);
      throw error;
    }
  };

  const isFavorite = (verseReference: string) => {
    return favorites.some(f => f.verse_reference === verseReference);
  };

  const getFavoriteId = (verseReference: string) => {
    return favorites.find(f => f.verse_reference === verseReference)?.id;
  };

  return {
    favorites,
    loading,
    addFavorite,
    removeFavorite,
    isFavorite,
    getFavoriteId,
    refetch: fetchFavorites,
  };
};
