import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { MessageCircleQuestion, Send, Loader2, X, Sparkles } from 'lucide-react';
import { invokeBibleAI } from '@/lib/bibleAI';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';

interface VerseQAProps {
  versesText: string;
  reference: string;
  language: 'en' | 'pt';
}

interface QAItem {
  question: string;
  answer: string;
}

export const VerseQA = ({ versesText, reference, language }: VerseQAProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<QAItem[]>([]);
  const { toast } = useToast();

  const askQuestion = useCallback(async () => {
    if (!question.trim() || !versesText) return;
    
    setLoading(true);
    const currentQuestion = question;
    setQuestion('');
    
    try {
      const { data, error } = await invokeBibleAI('bible-ai', {
        body: {
          type: 'verse-qa',
          text: versesText,
          reference,
          language,
          question: currentQuestion
        },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      setHistory(prev => [...prev, { question: currentQuestion, answer: data.answer }]);
    } catch (err) {
      console.error('Error asking question:', err);
      toast({
        title: language === 'en' ? 'Error' : 'Erro',
        description: err instanceof Error ? err.message : (language === 'pt' ? 'Não foi possível obter a resposta' : 'Failed to get answer'),
        variant: 'destructive'
      });
      // Restore the question so user can try again
      setQuestion(currentQuestion);
    } finally {
      setLoading(false);
    }
  }, [question, versesText, reference, language, toast]);

  const clearHistory = () => {
    setHistory([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      askQuestion();
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2">
          <MessageCircleQuestion className="h-4 w-4" />
          {language === 'en' ? 'Ask Questions' : 'Fazer Perguntas'}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {language === 'en' ? 'Ask About Today\'s Reading' : 'Pergunte Sobre a Leitura de Hoje'}
          </SheetTitle>
        </SheetHeader>
        
        <div className="flex flex-col h-[calc(100vh-120px)] mt-4">
          {/* Q&A History */}
          <ScrollArea className="flex-1 pr-4">
            {history.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircleQuestion className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">
                  {language === 'en' 
                    ? 'Ask any question about today\'s Bible reading and get AI-powered insights.'
                    : 'Faça qualquer pergunta sobre a leitura bíblica de hoje e receba insights com IA.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item, idx) => (
                  <Card key={idx} className="overflow-hidden">
                    <CardContent className="p-3 space-y-2">
                      <div className="bg-primary/10 rounded-lg p-2">
                        <p className="text-sm font-medium">{item.question}</p>
                      </div>
                      <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                        {item.answer}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
          
          {/* Clear button */}
          {history.length > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearHistory}
              className="self-start mt-2 text-muted-foreground"
            >
              <X className="h-3 w-3 mr-1" />
              {language === 'en' ? 'Clear history' : 'Limpar histórico'}
            </Button>
          )}
          
          {/* Input area */}
          <div className="mt-4 space-y-2">
            <Textarea
              placeholder={language === 'en' 
                ? 'Ask a question about today\'s verses...'
                : 'Faça uma pergunta sobre os versículos de hoje...'}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              className="resize-none min-h-[80px]"
              disabled={loading}
            />
            <Button 
              onClick={askQuestion} 
              disabled={loading || !question.trim()}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {language === 'en' ? 'Thinking...' : 'Pensando...'}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Ask' : 'Perguntar'}
                </>
              )}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
