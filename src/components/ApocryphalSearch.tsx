import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Loader2, BookOpen, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { invokeBibleAI } from '@/lib/bibleAI';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

interface SearchResult {
  bookId: string;
  bookName: string;
  excerpt: string;
  relevance: string;
}

interface ApocryphalSearchProps {
  language: 'en' | 'pt';
}

const ApocryphalSearch = ({ language }: ApocryphalSearchProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [readingIndex, setReadingIndex] = useState<number | null>(null);
  const { isSpeaking, isSupported, speak, stop } = useTextToSpeech({ language });

  const handleReadExcerpt = (excerpt: string, index: number) => {
    if (isSpeaking && readingIndex === index) {
      stop();
      setReadingIndex(null);
    } else {
      stop();
      setReadingIndex(index);
      speak(excerpt);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setSearched(true);
    stop();
    setReadingIndex(null);
    
    try {
      const { data, error } = await invokeBibleAI('bible-ai', {
        body: {
          type: 'apocryphal-search',
          searchTerms: query,
          language
        }
      });
      
      if (error) throw error;
      setResults(data?.results || []);
    } catch (err) {
      console.error('Error searching apocryphal texts:', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <Card>
      <CardHeader className="p-4 pb-3">
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          {language === 'en' ? 'Search Apocryphal Texts' : 'Pesquisar Textos Apócrifos'}
        </CardTitle>
        <CardDescription>
          {language === 'en' 
            ? 'Find specific topics, characters, or themes across all apocryphal texts'
            : 'Encontre tópicos, personagens ou temas específicos em todos os textos apócrifos'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        <div className="flex gap-2">
          <Input
            placeholder={language === 'en' 
              ? 'Angels, wisdom, prophecies...' 
              : 'Anjos, sabedoria, profecias...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="min-w-0 flex-1"
          />
          <Button className="shrink-0" aria-label={language === 'en' ? 'Search apocryphal texts' : 'Pesquisar textos apócrifos'} onClick={handleSearch} disabled={loading || !query.trim()}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>

        {searched && (
          <div className="space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {language === 'en' ? 'Searching...' : 'Pesquisando...'}
                </span>
              </div>
            ) : results.length > 0 ? (
              <ScrollArea className="h-[300px]">
                <div className="space-y-3 pr-4">
                  {results.map((result, idx) => (
                    <Card key={idx} className="bg-muted/50">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-2 mb-2">
                          <BookOpen className="h-4 w-4 text-primary mt-0.5" />
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm">{result.bookName}</h4>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Sparkles className="h-3 w-3" />
                              {result.relevance}
                            </span>
                          </div>
                          {isSupported && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleReadExcerpt(result.excerpt, idx)}
                              className="h-7 w-7 p-0"
                            >
                              {isSpeaking && readingIndex === idx ? (
                                <VolumeX className="h-4 w-4" />
                              ) : (
                                <Volume2 className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {result.excerpt}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>
                  {language === 'en' 
                    ? 'No results found. Try different keywords.' 
                    : 'Nenhum resultado encontrado. Tente outras palavras-chave.'}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ApocryphalSearch;
