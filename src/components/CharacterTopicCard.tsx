import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, Loader2, BookOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface CharacterTopic {
  title: string;
  summary: string;
  category: string;
}

interface CharacterTopicCardProps {
  topic: CharacterTopic;
  characterName: string;
  language: 'en' | 'pt';
}

const CharacterTopicCard = ({ topic, characterName, language }: CharacterTopicCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const [deepContent, setDeepContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleExpand = async () => {
    if (expanded) {
      setExpanded(false);
      return;
    }

    if (deepContent) {
      setExpanded(true);
      return;
    }

    setLoading(true);
    setExpanded(true);

    try {
      const { data, error } = await supabase.functions.invoke('bible-ai', {
        body: {
          type: 'deep-study',
          characterName,
          topicTitle: topic.title,
          topicSummary: topic.summary,
          language
        }
      });

      if (error) throw error;
      setDeepContent(data?.content || '');
    } catch (err) {
      console.error('Error fetching deep study:', err);
      setDeepContent(language === 'en' 
        ? 'Failed to load detailed study. Please try again.'
        : 'Falha ao carregar estudo detalhado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const categoryColors: Record<string, string> = {
    'life-event': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'relationship': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    'spiritual': 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
    'legacy': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'challenge': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    'teaching': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  };

  const categoryLabels: Record<string, Record<string, string>> = {
    'life-event': { en: 'Life Event', pt: 'Evento de Vida' },
    'relationship': { en: 'Relationship', pt: 'Relacionamento' },
    'spiritual': { en: 'Spiritual', pt: 'Espiritual' },
    'legacy': { en: 'Legacy', pt: 'Legado' },
    'challenge': { en: 'Challenge', pt: 'Desafio' },
    'teaching': { en: 'Teaching', pt: 'Ensinamento' },
  };

  return (
    <Card className="overflow-hidden transition-all duration-200 hover:shadow-md">
      <button 
        onClick={handleExpand}
        className="w-full text-left"
      >
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <Badge 
                variant="secondary" 
                className={`mb-2 ${categoryColors[topic.category] || 'bg-muted'}`}
              >
                {categoryLabels[topic.category]?.[language] || topic.category}
              </Badge>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary shrink-0" />
                {topic.title}
              </CardTitle>
            </div>
            {expanded ? (
              <ChevronUp className="h-5 w-5 text-muted-foreground shrink-0" />
            ) : (
              <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground">{topic.summary}</p>
        </CardContent>
      </button>

      {expanded && (
        <CardContent className="pt-0 border-t bg-muted/30">
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground">
                {language === 'en' ? 'Loading detailed study...' : 'Carregando estudo detalhado...'}
              </span>
            </div>
          ) : deepContent ? (
            <div className="prose prose-sm dark:prose-invert max-w-none py-4">
              {deepContent.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="text-sm leading-relaxed mb-3 last:mb-0">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}
        </CardContent>
      )}
    </Card>
  );
};

export default CharacterTopicCard;
