import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Loader2, BookOpen, Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

interface SearchResult {
  reference: string;
  text: string;
  book: string;
  chapter: number;
  verse: number;
  context: string;
}

interface BibleSearchProps {
  language: string;
}

const BibleSearch = ({ language }: BibleSearchProps) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const { speak, stop, pause, resume, isPaused, isSpeaking } = useTextToSpeech({ language: language as 'en' | 'pt' });

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError('');
    setResults([]);
    setSummary('');

    try {
      const { data, error: fnError } = await supabase.functions.invoke('bible-ai', {
        body: {
          type: 'bible-search',
          searchTerms: query,
          language
        }
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      setResults(data.verses || []);
      setSummary(data.summary || '');
    } catch (err) {
      console.error('Bible search error:', err);
      setError(language === 'en' 
        ? 'Failed to search. Please try again.' 
        : 'Falha na pesquisa. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleReadSummary = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(summary);
    }
  };

  const handleReadVerse = (text: string) => {
    if (isSpeaking) {
      stop();
    } else {
      speak(text);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          {language === 'en' ? 'Search the Bible' : 'Pesquisar na Bíblia'}
        </CardTitle>
        <CardDescription>
          {language === 'en' 
            ? 'Find verses about any topic, person, or theme in the Bible'
            : 'Encontre versículos sobre qualquer tema, pessoa ou assunto na Bíblia'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder={language === 'en' ? 'Search for topics, characters, themes...' : 'Pesquise tópicos, personagens, temas...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={loading || !query.trim()}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        {summary && (
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {language === 'en' ? 'Summary' : 'Resumo'}
              </h4>
              <div className="flex gap-1">
                {isSpeaking && (
                  <Button variant="ghost" size="sm" onClick={isPaused ? resume : pause}>
                    {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={handleReadSummary}>
                  {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{summary}</p>
          </div>
        )}

        {results.length > 0 && (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {language === 'en' 
                  ? `Found ${results.length} verses`
                  : `${results.length} versículos encontrados`}
              </p>
              {results.map((result, idx) => (
                <div 
                  key={`${result.reference}-${idx}`}
                  className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-primary">{result.reference}</p>
                      <p className="text-sm mt-1">{result.text}</p>
                      {result.context && (
                        <p className="text-xs text-muted-foreground mt-1 italic">{result.context}</p>
                      )}
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleReadVerse(result.text)}
                      className="shrink-0"
                    >
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {!loading && results.length === 0 && query && !error && (
          <p className="text-center text-muted-foreground py-4">
            {language === 'en' 
              ? 'Enter a search term and click search'
              : 'Digite um termo e clique em pesquisar'}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default BibleSearch;
