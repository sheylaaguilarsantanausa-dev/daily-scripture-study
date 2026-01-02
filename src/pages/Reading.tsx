import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useNotes } from '@/hooks/useNotes';
import { useProfile } from '@/hooks/useProfile';
import { useBibleText } from '@/hooks/useBibleText';
import { readingPlan } from '@/data/readingPlan';
import { chronologicalPlan } from '@/data/chronologicalPlan';
import { ArrowLeft, ArrowRight, Check, Save, BookOpen, StickyNote, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const Reading = () => {
  const { day } = useParams<{ day: string }>();
  const navigate = useNavigate();
  const dayNumber = parseInt(day || '1', 10);
  const { toast } = useToast();
  
  const { isCompleted, markAsComplete, unmarkAsComplete } = useReadingProgress();
  const { note, saveNote, loading: noteLoading } = useNotes(dayNumber);
  const { language, readingPlanType } = useProfile();
  
  const [noteContent, setNoteContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Get the correct reading plan
  const plan = readingPlanType === 'chronological' ? chronologicalPlan : readingPlan;
  const reading = plan.find(r => r.day === dayNumber);
  const completed = isCompleted(dayNumber);

  // Fetch Bible text
  const { chapters: bibleChapters, loading: bibleLoading, error: bibleError } = useBibleText(
    reading?.book || '',
    reading?.chapters || [],
    language
  );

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
            {bibleLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {language === 'en' ? 'Loading Bible text...' : 'Carregando texto bíblico...'}
                </span>
              </div>
            ) : bibleError ? (
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-lg leading-relaxed text-muted-foreground">
                  {language === 'en' ? (
                    <>
                      Unable to load Bible text. Please open your Bible to <strong>{reading.reference.en}</strong> and read today's passage.
                    </>
                  ) : (
                    <>
                      Não foi possível carregar o texto bíblico. Por favor, abra sua Bíblia em <strong>{reading.reference.pt}</strong> e leia a passagem de hoje.
                    </>
                  )}
                </p>
              </div>
            ) : (
              <div className="prose dark:prose-invert max-w-none">
                {bibleChapters.map((chapter) => (
                  <div key={chapter.chapter} className="mb-8">
                    <h3 className="text-xl font-bold mb-4 text-primary">
                      {reading.book} {chapter.chapter}
                    </h3>
                    <div className="text-lg leading-relaxed space-y-1">
                      {chapter.verses.map((verse) => (
                        <span key={verse.verse} className="inline">
                          <sup className="text-xs text-muted-foreground font-bold mr-1">{verse.verse}</sup>
                          {verse.text}{' '}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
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
