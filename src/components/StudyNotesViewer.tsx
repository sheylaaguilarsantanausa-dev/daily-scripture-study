import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { StickyNote, Calendar, ChevronRight, Loader2, X } from 'lucide-react';
import { readingPlan } from '@/data/readingPlan';
import { chronologicalPlan } from '@/data/chronologicalPlan';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Note {
  id: string;
  day_number: number;
  content: string;
  updated_at: string;
}

interface StudyNotesViewerProps {
  language: 'en' | 'pt';
  readingPlanType: string;
  onNavigateToDay?: (day: number) => void;
}

export const StudyNotesViewer = ({ language, readingPlanType, onNavigateToDay }: StudyNotesViewerProps) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNote, setExpandedNote] = useState<string | null>(null);

  const plan = readingPlanType === 'chronological' ? chronologicalPlan : readingPlan;

  useEffect(() => {
    if (user) {
      fetchAllNotes();
    }
  }, [user]);

  const fetchAllNotes = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('reading_notes')
        .select('*')
        .eq('user_id', user.id)
        .order('day_number', { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getReadingReference = (dayNumber: number) => {
    const reading = plan.find(r => r.day === dayNumber);
    return reading?.reference[language] || `${language === 'pt' ? 'Dia' : 'Day'} ${dayNumber}`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">
            {language === 'en' ? 'Loading notes...' : 'Carregando anotações...'}
          </span>
        </CardContent>
      </Card>
    );
  }

  if (notes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <StickyNote className="h-5 w-5" />
            {language === 'en' ? 'Study Notes' : 'Notas de Estudo'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            {language === 'en' 
              ? 'No notes yet. Start reading and take notes to see them here!'
              : 'Nenhuma anotação ainda. Comece a ler e faça anotações para vê-las aqui!'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <StickyNote className="h-5 w-5" />
          {language === 'en' ? 'Study Notes' : 'Notas de Estudo'}
          <span className="text-sm font-normal text-muted-foreground ml-2">
            ({notes.length} {language === 'en' ? 'notes' : 'notas'})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {notes.map((note) => (
              <div 
                key={note.id}
                className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-amber-700 dark:text-amber-300">
                        {language === 'en' ? 'Day' : 'Dia'} {note.day_number}
                      </span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-sm text-muted-foreground">
                        {getReadingReference(note.day_number)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <Calendar className="h-3 w-3" />
                      {format(
                        new Date(note.updated_at),
                        language === 'pt' ? "d 'de' MMM 'de' yyyy" : 'MMM d, yyyy',
                        { locale: language === 'pt' ? ptBR : undefined }
                      )}
                    </div>
                    
                    {expandedNote === note.id ? (
                      <div className="mt-2">
                        <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2 text-xs"
                          onClick={() => setExpandedNote(null)}
                        >
                          <X className="h-3 w-3 mr-1" />
                          {language === 'en' ? 'Collapse' : 'Recolher'}
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm line-clamp-2 text-muted-foreground">
                          {note.content}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-1 text-xs p-0 h-auto"
                          onClick={() => setExpandedNote(note.id)}
                        >
                          {language === 'en' ? 'Read more...' : 'Ler mais...'}
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  {onNavigateToDay && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0"
                      onClick={() => onNavigateToDay(note.day_number)}
                      title={language === 'en' ? 'Go to reading' : 'Ir para leitura'}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
