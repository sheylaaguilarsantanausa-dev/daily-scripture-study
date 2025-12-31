import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface ReadingProgress {
  day_number: number;
  completed_at: string;
}

export const useReadingProgress = () => {
  const { user } = useAuth();
  const [completedDays, setCompletedDays] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProgress();
    } else {
      setCompletedDays(new Set());
      setLoading(false);
    }
  }, [user]);

  const fetchProgress = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('reading_progress')
        .select('day_number, completed_at')
        .eq('user_id', user.id);

      if (error) throw error;

      const days = new Set(data?.map((p: ReadingProgress) => p.day_number) || []);
      setCompletedDays(days);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsComplete = async (dayNumber: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('reading_progress')
        .insert({ user_id: user.id, day_number: dayNumber });

      if (error) throw error;

      setCompletedDays(prev => new Set([...prev, dayNumber]));
    } catch (error) {
      console.error('Error marking as complete:', error);
    }
  };

  const unmarkAsComplete = async (dayNumber: number) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('reading_progress')
        .delete()
        .eq('user_id', user.id)
        .eq('day_number', dayNumber);

      if (error) throw error;

      setCompletedDays(prev => {
        const next = new Set(prev);
        next.delete(dayNumber);
        return next;
      });
    } catch (error) {
      console.error('Error unmarking:', error);
    }
  };

  const isCompleted = (dayNumber: number) => completedDays.has(dayNumber);

  const getStreak = () => {
    const sortedDays = Array.from(completedDays).sort((a, b) => b - a);
    if (sortedDays.length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const currentDay = Math.ceil((today.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
    
    for (let i = currentDay; i > 0 && completedDays.has(i); i--) {
      streak++;
    }
    
    return streak;
  };

  const getProgress = () => {
    return {
      completed: completedDays.size,
      total: 365,
      percentage: Math.round((completedDays.size / 365) * 100)
    };
  };

  return {
    completedDays,
    loading,
    markAsComplete,
    unmarkAsComplete,
    isCompleted,
    getStreak,
    getProgress,
    refetch: fetchProgress
  };
};
