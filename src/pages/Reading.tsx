import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useNotes } from '@/hooks/useNotes';
import { useProfile } from '@/hooks/useProfile';
import { getReadingForDay } from '@/data/readingPlan';
import { ArrowLeft, ArrowRight, Check, Save, BookOpen, StickyNote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const Reading = () => {
  const { day } = useParams<{ day: string }>();
  const navigate = useNavigate();
  const dayNumber = parseInt(day || '1', 10);
  const { toast } = useToast();
  
  const { isCompleted, markAsComplete, unmarkAsComplete } = useReadingProgress();
  const { note, saveNote, loading: noteLoading } = useNotes(dayNumber);
  const { language } = useProfile();
  
  const [noteContent, setNoteContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  
  const reading = getReadingForDay(dayNumber);
  const completed = isCompleted(dayNumber);

  useEffect(() => {
    if (note) {
      setNoteContent(note.content);
    } else {
      setNoteContent('');
    }
  }, [note]);

  const handleSaveNote = async () => {
    setIsSaving(true);
    await saveNote(noteContent);
    setIsSaving(false);
    toast({
      title: 'Note saved',
      description: 'Your note has been saved successfully.'
    });
  };

  const handleToggleComplete = async () => {
    if (completed) {
      await unmarkAsComplete(dayNumber);
      toast({ title: 'Marked as unread' });
    } else {
      await markAsComplete(dayNumber);
      toast({ title: 'Marked as complete! 🎉' });
    }
  };

  const goToDay = (newDay: number) => {
    if (newDay >= 1 && newDay <= 365) {
      navigate(`/read/${newDay}`);
    }
  };

  if (!reading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Reading not found for day {dayNumber}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-lg font-bold">Day {dayNumber}</h1>
              <p className="text-sm text-muted-foreground">{reading.reference[language]}</p>
            </div>
          </div>
          <Button
            onClick={handleToggleComplete}
            variant={completed ? "default" : "outline"}
            className={cn(completed && "bg-green-600 hover:bg-green-700")}
          >
            <Check className="h-4 w-4 mr-2" />
            {completed ? 'Completed' : 'Mark Complete'}
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Reading Content */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              {reading.reference[language]}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-lg leading-relaxed text-muted-foreground">
                {language === 'en' ? (
                  <>
                    Open your Bible to <strong>{reading.reference.en}</strong> and read today's passage.
                    <br /><br />
                    Take your time to reflect on what you read. What stands out to you? 
                    What is God speaking to you through this passage?
                  </>
                ) : (
                  <>
                    Abra sua Bíblia em <strong>{reading.reference.pt}</strong> e leia a passagem de hoje.
                    <br /><br />
                    Reserve um tempo para refletir sobre o que você leu. O que se destaca para você?
                    O que Deus está falando com você através desta passagem?
                  </>
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Notes Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <StickyNote className="h-5 w-5" />
              {language === 'en' ? 'Your Notes' : 'Suas Anotações'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder={language === 'en' 
                ? "Write your thoughts, reflections, or key takeaways from today's reading..."
                : "Escreva seus pensamentos, reflexões ou principais aprendizados da leitura de hoje..."
              }
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              className="min-h-[150px] resize-y"
            />
            <Button onClick={handleSaveNote} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : language === 'en' ? 'Save Note' : 'Salvar Anotação'}
            </Button>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-4">
          <Button
            variant="outline"
            onClick={() => goToDay(dayNumber - 1)}
            disabled={dayNumber <= 1}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {language === 'en' ? 'Previous Day' : 'Dia Anterior'}
          </Button>
          <span className="text-muted-foreground">
            {dayNumber} / 365
          </span>
          <Button
            variant="outline"
            onClick={() => goToDay(dayNumber + 1)}
            disabled={dayNumber >= 365}
          >
            {language === 'en' ? 'Next Day' : 'Próximo Dia'}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Reading;
