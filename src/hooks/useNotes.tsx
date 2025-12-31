import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface Note {
  id: string;
  day_number: number;
  content: string;
  updated_at: string;
}

export const useNotes = (dayNumber?: number) => {
  const { user } = useAuth();
  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && dayNumber) {
      fetchNote();
    } else {
      setNote(null);
      setLoading(false);
    }
  }, [user, dayNumber]);

  const fetchNote = async () => {
    if (!user || !dayNumber) return;

    try {
      const { data, error } = await supabase
        .from('reading_notes')
        .select('*')
        .eq('user_id', user.id)
        .eq('day_number', dayNumber)
        .maybeSingle();

      if (error) throw error;
      setNote(data);
    } catch (error) {
      console.error('Error fetching note:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveNote = async (content: string) => {
    if (!user || !dayNumber) return;

    try {
      if (note) {
        // Update existing note
        const { error } = await supabase
          .from('reading_notes')
          .update({ content })
          .eq('id', note.id);

        if (error) throw error;
        setNote(prev => prev ? { ...prev, content } : null);
      } else {
        // Create new note
        const { data, error } = await supabase
          .from('reading_notes')
          .insert({ user_id: user.id, day_number: dayNumber, content })
          .select()
          .single();

        if (error) throw error;
        setNote(data);
      }
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  return {
    note,
    loading,
    saveNote,
    refetch: fetchNote
  };
};
