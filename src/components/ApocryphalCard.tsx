import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookOpen, Calendar, Globe, Loader2, Sparkles, Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { ApocryphalBook } from '@/data/apocryphalBooks';
import { invokeBibleAI } from '@/lib/bibleAI';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

interface ApocryphalCardProps {
  book: ApocryphalBook;
  language: 'en' | 'pt';
}

const ApocryphalCard = ({ book, language }: ApocryphalCardProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const { isSpeaking, isPaused, isSupported, speak, pause, resume, stop } = useTextToSpeech({ language });

  const handleReadAloud = () => {
    const textToRead = content || summary;
    if (!textToRead) return;
    
    if (isSpeaking && !isPaused) {
      pause();
    } else if (isSpeaking && isPaused) {
      resume();
    } else {
      speak(textToRead);
    }
  };

  const handleRead = async () => {
    setIsOpen(true);
    if (!content) {
      setLoading(true);
      try {
        const { data, error } = await invokeBibleAI('bible-ai', {
          body: {
            type: 'apocryphal-content',
            bookId: book.id,
            bookName: book.name[language],
            language
          }
        });
        
        if (error) throw error;
        setContent(data?.content || '');
      } catch (err) {
        console.error('Error fetching apocryphal content:', err);
        setContent(language === 'en' 
          ? 'Failed to load content. Please try again.' 
          : 'Falha ao carregar conteúdo. Tente novamente.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSummarize = async () => {
    if (summary) return;
    
    setLoadingSummary(true);
    try {
      const { data, error } = await invokeBibleAI('bible-ai', {
        body: {
          type: 'apocryphal-summary',
          bookId: book.id,
          bookName: book.name[language],
          language
        }
      });
      
      if (error) throw error;
      setSummary(data?.summary || '');
    } catch (err) {
      console.error('Error fetching summary:', err);
      setSummary(language === 'en' 
        ? 'Failed to generate summary. Please try again.' 
        : 'Falha ao gerar resumo. Tente novamente.');
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <>
      <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={handleRead}>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            {book.name[language]}
          </CardTitle>
          <CardDescription className="text-xs">
            {book.description[language]}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" />
              {language === 'pt' ? ({ Jewish: 'Judaica', 'Jewish-Hellenistic': 'Judaico-helenística', 'Early Christian': 'Cristã primitiva', 'Gnostic Christian': 'Cristã gnóstica' }[book.origin] || book.origin) : book.origin}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {language === 'pt' ? book.period.replace(/(\d+)(?:st|nd|rd|th) century/g, 'século $1').replace(/BC/g, 'a.C.').replace(/AD/g, 'd.C.') : book.period}
            </span>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              {book.name[language]}
            </DialogTitle>
            <DialogDescription>
              {book.description[language]} • {language === 'pt' ? ({ Jewish: 'Judaica', 'Jewish-Hellenistic': 'Judaico-helenística', 'Early Christian': 'Cristã primitiva', 'Gnostic Christian': 'Cristã gnóstica' }[book.origin] || book.origin) : book.origin} • {language === 'pt' ? book.period.replace(/(\d+)(?:st|nd|rd|th) century/g, 'século $1').replace(/BC/g, 'a.C.').replace(/AD/g, 'd.C.') : book.period}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex gap-2 mb-4">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleSummarize}
              disabled={loadingSummary}
            >
              {loadingSummary ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              {language === 'en' ? 'Summarize' : 'Resumir'}
            </Button>
            
            {isSupported && (content || summary) && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReadAloud}
                >
                  {isSpeaking && !isPaused ? (
                    <>
                      <Pause className="h-4 w-4 mr-1" />
                      {language === 'en' ? 'Pause' : 'Pausar'}
                    </>
                  ) : isSpeaking && isPaused ? (
                    <>
                      <Play className="h-4 w-4 mr-1" />
                      {language === 'en' ? 'Resume' : 'Continuar'}
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 mr-1" />
                      {language === 'en' ? 'Read Aloud' : 'Ler em Voz Alta'}
                    </>
                  )}
                </Button>
                {isSpeaking && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={stop}
                  >
                    <VolumeX className="h-4 w-4 mr-1" />
                    {language === 'en' ? 'Stop' : 'Parar'}
                  </Button>
                )}
              </>
            )}
          </div>

          {summary && (
            <div className="bg-primary/5 p-4 rounded-lg mb-4 border border-primary/20">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                {language === 'en' ? 'Summary' : 'Resumo'}
              </h4>
              <p className="text-sm leading-relaxed">{summary}</p>
            </div>
          )}

          <ScrollArea className="h-[400px] pr-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {language === 'en' ? 'Loading content...' : 'Carregando conteúdo...'}
                </span>
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {content.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="text-sm leading-relaxed mb-3">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ApocryphalCard;
