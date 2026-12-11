import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Loader2, BookOpen, Volume2, VolumeX, Pause, Play, ChevronDown, ChevronUp, X, RotateCcw } from 'lucide-react';
import { invokeBibleAI } from '@/lib/bibleAI';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

interface SearchResult {
  reference: string;
  text: string;
  book: string;
  chapter: number;
  verse: number;
  context: string;
}

interface PassageVerse {
  verse: number;
  text: string;
  isHighlighted: boolean;
}

interface PassageData {
  verses: PassageVerse[];
  reference: string;
  book: string;
  chapter: number;
  originalVerse: number;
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
  const [expandedVerse, setExpandedVerse] = useState<string | null>(null);
  const [passageData, setPassageData] = useState<PassageData | null>(null);
  const [loadingPassage, setLoadingPassage] = useState(false);
  const [passageError, setPassageError] = useState('');
  const [passageResult, setPassageResult] = useState<SearchResult | null>(null);
  const { speak, stop, pause, resume, isPaused, isSpeaking } = useTextToSpeech({ language: language as 'en' | 'pt' });

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError('');
    setResults([]);
    setSummary('');
    setExpandedVerse(null);
    setPassageData(null);
    setPassageError('');
    setPassageResult(null);

    try {
      const { data, error: fnError } = await invokeBibleAI('bible-ai', {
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
      setError(err instanceof Error ? err.message : language === 'en' 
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

  const loadPassage = async (result: SearchResult) => {
    setLoadingPassage(true);
    setPassageError('');

    try {
      const { data, error: fnError } = await invokeBibleAI('bible-ai', {
        body: {
          type: 'verse-passage',
          text: JSON.stringify({
            book: result.book,
            chapter: result.chapter,
            verseStart: result.verse,
            verseEnd: result.verse
          }),
          language
        }
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      setPassageData(data);
    } catch (err) {
      console.error('Failed to load passage:', err);
      setPassageData(null);
      setPassageError(language === 'en'
        ? 'Unable to load the Bible passage. Please try again.'
        : 'Não foi possível carregar a passagem bíblica. Tente novamente.');
    } finally {
      setLoadingPassage(false);
    }
  };

  const handleVerseClick = (result: SearchResult) => {
    const verseKey = `${result.book}-${result.chapter}-${result.verse}`;

    if (expandedVerse === verseKey) {
      setExpandedVerse(null);
      setPassageData(null);
      setPassageError('');
      setPassageResult(null);
      return;
    }

    setExpandedVerse(verseKey);
    setPassageResult(result);
    setPassageData(null);
    void loadPassage(result);
  };

  const handleReadSummary = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(summary);
    }
  };

  const handleReadVerse = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      stop();
    } else {
      speak(text);
    }
  };

  const handleReadPassage = () => {
    if (!passageData) return;
    if (isSpeaking) {
      stop();
    } else {
      const fullText = passageData.verses.map(v => `${language === 'pt' ? 'Versículo' : 'Verse'} ${v.verse}: ${v.text}`).join(' ');
      speak(fullText);
    }
  };

  return (
    <Card>
      <CardHeader className="p-4 pb-3">
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          {language === 'en' ? 'Search the Bible' : 'Pesquisar na Bíblia'}
        </CardTitle>
        <CardDescription>
          {language === 'en' 
            ? 'Find verses about any topic, person, or theme. Click on a verse to read the full context.'
            : 'Encontre versículos sobre qualquer tema, pessoa ou assunto. Clique em um versículo para ler o contexto completo.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        <div className="flex gap-2">
          <Input
            placeholder={language === 'en' ? 'Topic, person or keyword...' : 'Tema, pessoa ou palavra...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="min-w-0 flex-1"
          />
          <Button className="shrink-0" aria-label={language === 'en' ? 'Search' : 'Pesquisar'} onClick={handleSearch} disabled={loading || !query.trim()}>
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
                {language === 'en' ? 'Historical Context & Summary' : 'Contexto Histórico e Resumo'}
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
            <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{summary}</div>
          </div>
        )}

        {results.length > 0 && (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {language === 'en' 
                  ? `Found ${results.length} verses - click to expand and read context`
                  : `${results.length} versículos encontrados - clique para expandir e ler o contexto`}
              </p>
              {results.map((result, idx) => {
                const verseKey = `${result.book}-${result.chapter}-${result.verse}`;
                const isExpanded = expandedVerse === verseKey;
                
                return (
                  <div 
                    key={`${result.reference}-${idx}`}
                    className={`border rounded-lg transition-all ${isExpanded ? 'ring-2 ring-primary' : 'hover:bg-muted/50 cursor-pointer'}`}
                  >
                    <div 
                      className="p-3 flex items-start justify-between gap-2"
                      onClick={() => handleVerseClick(result)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-primary">{result.reference}</p>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <p className="text-sm mt-1">{result.text}</p>
                        {result.context && (
                          <p className="text-xs text-muted-foreground mt-1 italic">{result.context}</p>
                        )}
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => handleReadVerse(result.text, e)}
                        className="shrink-0"
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {isExpanded && (
                      <div className="border-t bg-muted/30 p-4">
                        {loadingPassage ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            <span className="ml-2 text-sm text-muted-foreground">
                              {language === 'en' ? 'Loading passage...' : 'Carregando passagem...'}
                            </span>
                          </div>
                        ) : passageData ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h5 className="font-semibold text-sm">
                                {passageData.reference}
                              </h5>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={handleReadPassage}>
                                  <Volume2 className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => {
                                    setExpandedVerse(null);
                                    setPassageData(null);
                                    setPassageError('');
                                    setPassageResult(null);
                                  }}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                            <div className="space-y-2">
                              {passageData.verses.map((v) => (
                                <p 
                                  key={v.verse}
                                  className={`text-sm ${v.isHighlighted ? 'bg-primary/20 p-2 rounded font-medium' : 'text-muted-foreground'}`}
                                >
                                  <span className="font-bold text-primary mr-1">{v.verse}</span>
                                  {v.text}
                                </p>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div role="alert" className="flex flex-col items-center gap-3 py-4 text-center">
                            <p className="text-sm text-destructive">
                              {passageError || (language === 'en' ? 'Unable to load the Bible passage.' : 'Não foi possível carregar a passagem bíblica.')}
                            </p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => passageResult && void loadPassage(passageResult)}
                              disabled={!passageResult}
                            >
                              <RotateCcw className="h-4 w-4 mr-2" />
                              {language === 'en' ? 'Try again' : 'Tentar novamente'}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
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
