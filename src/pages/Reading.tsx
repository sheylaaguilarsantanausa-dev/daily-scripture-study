import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useNotes } from '@/hooks/useNotes';
import { useProfile } from '@/hooks/useProfile';
import { useBibleText } from '@/hooks/useBibleText';
import { useFavoriteVerses } from '@/hooks/useFavoriteVerses';
import { useBibleAI } from '@/hooks/useBibleAI';
import { useBibleReaderEnhanced } from '@/hooks/useBibleReaderEnhanced';
import { useSynonymLookup } from '@/hooks/useSynonymLookup';
import { useTextHighlight, highlightColorLabels } from '@/hooks/useTextHighlight';
import { useWordLookupHistory } from '@/hooks/useWordLookupHistory';
import { useReadingPosition } from '@/hooks/useReadingPosition';
import { useVerseExplanation } from '@/hooks/useVerseExplanation';
import { InteractiveVerse } from '@/components/InteractiveVerse';
import { StudyNotesViewer } from '@/components/StudyNotesViewer';
import { FloatingAudioControl } from '@/components/FloatingAudioControl';
import { WordLookupHistory } from '@/components/WordLookupHistory';
import { VerseQA } from '@/components/VerseQA';
import { readingPlan } from '@/data/readingPlan';
import { chronologicalPlan } from '@/data/chronologicalPlan';
import { getSelectedReading, getReadingPassages } from '@/data/selectedReadingPlan';
import { ArrowLeft, ArrowRight, Check, Save, BookOpen, StickyNote, Loader2, Heart, Sparkles, Volume2, Pause, Play, Square, Highlighter, Gauge, FileText, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const Reading = () => {
  const { day } = useParams<{ day: string }>();
  const navigate = useNavigate();
  const dayNumber = parseInt(day || '1', 10);
  const { toast } = useToast();
  
  const { isCompleted, markAsComplete, unmarkAsComplete } = useReadingProgress();
  const { note, saveNote } = useNotes(dayNumber);
  const { language, readingPlanType } = useProfile();
  const { favorites, addFavorite, removeFavorite, isFavorite, getFavoriteId } = useFavoriteVerses(dayNumber);
  const { summary, loadingSummary, generateSummary, reset } = useBibleAI();
  const { isReading, isPaused, currentVerseIndex, currentWordIndex, isSupported, speed, readVerses, pause, resume, stop, changeSpeed, startFromVerse, getCurrentVerseIndex } = useBibleReaderEnhanced({ language });
  const { lastPosition, savePosition, clearPosition } = useReadingPosition();
  const [showStudyTools, setShowStudyTools] = useState(false);
  const [showStudyNotes, setShowStudyNotes] = useState(false);
  const { loading: synonymLoading, result: synonymResult, lookupSynonym, clearResult } = useSynonymLookup(language);
  const { 
    selectedColor, 
    setSelectedColor, 
    toggleHighlight, 
    getHighlightClass, 
    isHighlighted,
    availableColors,
    clearAllHighlights 
  } = useTextHighlight(dayNumber);
  const { history: wordHistory, addToHistory, removeFromHistory, clearHistory: clearWordHistory } = useWordLookupHistory();
  const { toggleExplanation, getExplanation, isLoading: isExplainingVerse, clearExplanations } = useVerseExplanation(language);
  
  const [noteContent, setNoteContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Get the correct reading plan
  const reading = getSelectedReading(dayNumber, readingPlanType);
  const completed = isCompleted(dayNumber);

  // Fetch Bible text
  const { chapters: bibleChapters, loading: bibleLoading, error: bibleError, retry } = useBibleText(
    getReadingPassages(reading),
    language
  );

  // Reset AI data when day changes
  useEffect(() => {
    reset();
    clearExplanations();
  }, [dayNumber, reset, clearExplanations]);

  useEffect(() => {
    if (note) {
      setNoteContent(note.content);
    } else {
      setNoteContent('');
    }
  }, [note]);

  // Get full text for AI
  const fullText = useMemo(() => {
    return bibleChapters.map(chapter => 
      chapter.verses.map(v => `${v.verse}. ${v.text}`).join(' ')
    ).join('\n\n');
  }, [bibleChapters]);

  // Prepare verses for TTS with tracking index
  const allVerses = useMemo(() => {
    const verses: { text: string; reference: string; globalIndex: number }[] = [];
    let globalIdx = 0;
    bibleChapters.forEach(chapter => {
      chapter.verses.forEach(verse => {
        verses.push({
          text: verse.text,
          reference: `${chapter.book} ${chapter.chapter}:${verse.verse}`,
          globalIndex: globalIdx++
        });
      });
    });
    return verses;
  }, [bibleChapters, reading]);

  // Create a map for quick verse index lookup
  const verseIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    allVerses.forEach((v, idx) => {
      map.set(v.reference, idx);
    });
    return map;
  }, [allVerses]);

  const handleReadAloud = useCallback(() => {
    if (allVerses.length > 0) {
      readVerses(allVerses);
      toast({
        title: language === 'en' ? 'Reading started' : 'Leitura iniciada',
        description: language === 'en' ? 'Follow along as the text is read aloud' : 'Acompanhe enquanto o texto é lido em voz alta'
      });
    }
  }, [allVerses, readVerses, toast, language]);

  const handleStartFromVerse = useCallback((verseIndex: number) => {
    if (allVerses.length > 0 && verseIndex >= 0 && verseIndex < allVerses.length) {
      startFromVerse(allVerses, verseIndex);
      toast({
        title: language === 'en' ? 'Reading from verse' : 'Lendo a partir do versículo',
        description: allVerses[verseIndex].reference
      });
    }
  }, [allVerses, startFromVerse, toast, language]);

  // Handler that saves position before stopping
  const handleStop = useCallback(() => {
    const currentIdx = getCurrentVerseIndex();
    if (currentIdx > 0 && allVerses.length > 0 && currentIdx < allVerses.length) {
      savePosition(dayNumber, currentIdx, allVerses[currentIdx].reference);
    }
    stop();
  }, [getCurrentVerseIndex, allVerses, dayNumber, savePosition, stop]);

  // Handler to continue from last position
  const handleContinueFromLastPosition = useCallback(() => {
    if (lastPosition && lastPosition.dayNumber === dayNumber && allVerses.length > 0) {
      const verseIndex = lastPosition.verseIndex;
      if (verseIndex >= 0 && verseIndex < allVerses.length) {
        startFromVerse(allVerses, verseIndex);
        toast({
          title: language === 'en' ? 'Resuming from last position' : 'Continuando da última posição',
          description: lastPosition.reference
        });
      }
    }
  }, [lastPosition, dayNumber, allVerses, startFromVerse, toast, language]);

  // Check if we can continue from last position
  const canContinueFromLastPosition = lastPosition && 
    lastPosition.dayNumber === dayNumber && 
    lastPosition.verseIndex > 0 && 
    lastPosition.verseIndex < allVerses.length;

  const handleWordClick = useCallback((word: string) => {
    lookupSynonym(word);
  }, [lookupSynonym]);

  // Add to history when synonym result is received
  useEffect(() => {
    if (synonymResult && synonymResult.word) {
      addToHistory({
        word: synonymResult.word,
        definition: synonymResult.definition,
        biblicalMeaning: synonymResult.biblicalMeaning,
        synonyms: synonymResult.synonyms
      });
    }
  }, [synonymResult, addToHistory]);

  // Handle clicking on a Bible reference in the popup
  const handleReferenceClick = useCallback(async (reference: string) => {
    // Try to find if this reference exists in the current reading plan
    // Parse reference like "John 3:16" or "Genesis 1:1"
    const match = reference.match(/^(.+?)\s*(\d+):(\d+)$/);
    if (!match) {
      toast({
        title: language === 'en' ? 'Opening reference' : 'Abrindo referência',
        description: reference
      });
      return;
    }

    const [, bookName, chapter] = match;
    
    // Search both plans for a day containing this book and chapter
    const allPlans = [...readingPlan, ...chronologicalPlan];
    const foundDay = allPlans.find(r => {
      const bookMatch = r.book.toLowerCase() === bookName.toLowerCase() ||
                        r.reference.en.toLowerCase().includes(bookName.toLowerCase()) ||
                        r.reference.pt.toLowerCase().includes(bookName.toLowerCase());
      const chapterMatch = r.chapters.includes(parseInt(chapter));
      return bookMatch && chapterMatch;
    });

    if (foundDay) {
      navigate(`/read/${foundDay.day}`);
      toast({
        title: language === 'en' ? 'Navigating to reference' : 'Navegando para referência',
        description: `${reference} → ${language === 'en' ? 'Day' : 'Dia'} ${foundDay.day}`
      });
    } else {
      // If not in reading plan, show in a toast that we can't navigate there
      toast({
        title: language === 'en' ? 'Reference found' : 'Referência encontrada',
        description: `${reference} - ${language === 'en' ? 'Use Bible Search to explore this verse' : 'Use a Busca Bíblica para explorar este versículo'}`
      });
    }
  }, [navigate, language, toast]);

  const handleSaveNote = async () => {
    setIsSaving(true);
    await saveNote(noteContent);
    setIsSaving(false);
    toast({
      title: language === 'en' ? 'Note saved' : 'Anotação salva',
      description: language === 'en' ? 'Your note has been saved successfully.' : 'Sua anotação foi salva com sucesso.'
    });
  };

  const handleToggleComplete = async () => {
    if (completed) {
      await unmarkAsComplete(dayNumber);
      toast({ title: language === 'en' ? 'Marked as unread' : 'Marcado como não lido' });
    } else {
      await markAsComplete(dayNumber);
      toast({ title: language === 'en' ? 'Marked as complete! 🎉' : 'Marcado como concluído! 🎉' });
    }
  };

  const handleToggleFavorite = async (book: string, chapter: number, verse: number, text: string) => {
    const reference = `${book} ${chapter}:${verse}`;
    const existingId = getFavoriteId(reference);
    
    if (existingId) {
      await removeFavorite(existingId);
      toast({ title: language === 'en' ? 'Removed from favorites' : 'Removido dos favoritos' });
    } else {
      await addFavorite(dayNumber, reference, text);
      toast({ title: language === 'en' ? 'Added to favorites! ❤️' : 'Adicionado aos favoritos! ❤️' });
    }
  };

  const handleGenerateSummary = () => {
    if (fullText && reading) {
      generateSummary(fullText, reading.reference[language], language);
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
        <p>{language === 'pt' ? 'Leitura não encontrada para o dia' : 'Reading not found for day'} {dayNumber}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Button variant="ghost" size="icon" className="shrink-0" aria-label={language === 'pt' ? 'Voltar' : 'Back'} onClick={() => navigate('/')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg font-bold">{language === 'pt' ? 'Dia' : 'Day'} {dayNumber}</h1>
              <p className="text-xs sm:text-sm text-muted-foreground break-words">{reading.reference[language]}</p>
            </div>
          </div>
          <Button
            onClick={handleToggleComplete}
            variant={completed ? "default" : "outline"}
            className={cn("shrink-0", completed && "bg-green-600 hover:bg-green-700")}
          >
            <Check className="h-4 w-4 mr-2" />
            {completed ? (language === 'en' ? 'Completed' : 'Concluído') : (language === 'en' ? 'Mark Complete' : 'Concluir')}
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-4 sm:py-8 pb-24 space-y-6">
        <div className="flex gap-2">
          {isSupported && <Button variant="outline" disabled={!fullText} onClick={isReading ? (isPaused ? resume : pause) : handleReadAloud}><Volume2 className="mr-2 h-4 w-4" />{language === 'pt' ? (isReading ? (isPaused ? 'Continuar' : 'Pausar') : 'Ouvir') : (isReading ? (isPaused ? 'Resume' : 'Pause') : 'Listen')}</Button>}
          <Button variant={showStudyTools ? 'default' : 'outline'} aria-pressed={showStudyTools} onClick={() => setShowStudyTools(!showStudyTools)}><Sparkles className="mr-2 h-4 w-4" />{language === 'pt' ? 'Estudar' : 'Study'}</Button>
        </div>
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
              <div role="alert" className="space-y-4">
                <p className="text-lg leading-relaxed text-muted-foreground">{bibleError}</p>
                <Button variant="outline" onClick={retry}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  {language === 'pt' ? 'Tentar novamente' : 'Try again'}
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {bibleChapters.map((chapter) => (
                  <div key={`${chapter.book}-${chapter.chapter}`} className="mb-8">
                    <h3 className="text-xl font-bold mb-4 text-primary">
                      {chapter.bookName} {chapter.chapter}
                    </h3>
                    <div className="text-lg leading-relaxed space-y-1">
                      {chapter.verses.map((verse) => {
                        const reference = `${chapter.book} ${chapter.chapter}:${verse.verse}`;
                        const verseGlobalIndex = verseIndexMap.get(reference) ?? -1;
                        const isCurrentlyReading = isReading && currentVerseIndex === verseGlobalIndex;
                        
                        return (
                          <InteractiveVerse
                            key={verse.verse}
                            verseNumber={verse.verse}
                            text={verse.text}
                            reference={reference}
                            isCurrentlyReading={isCurrentlyReading}
                            currentWordIndex={isCurrentlyReading ? currentWordIndex : -1}
                            isFavorite={isFavorite(reference)}
                            isHighlighted={isHighlighted(reference)}
                            highlightClass={getHighlightClass(reference)}
                            onToggleFavorite={() => handleToggleFavorite(chapter.book, chapter.chapter, verse.verse, verse.text)}
                            onToggleHighlight={() => toggleHighlight(reference)}
                            onWordClick={handleWordClick}
                            onReferenceClick={handleReferenceClick}
                            onStartReadingFromHere={() => handleStartFromVerse(verseGlobalIndex)}
                            onPauseReading={pause}
                            onResumeReading={resume}
                            onExplainVerse={() => toggleExplanation(verse.text, reference)}
                            isReadingActive={isReading}
                            isPaused={isPaused}
                            isExplaining={isExplainingVerse(reference)}
                            verseExplanation={getExplanation(reference)}
                            synonymLoading={synonymLoading}
                            synonymResult={synonymResult}
                            language={language}
                            availableColors={availableColors}
                            selectedColor={selectedColor}
                            onColorChange={setSelectedColor}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI Tools */}
        {showStudyTools && !bibleLoading && !bibleError && fullText && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                {language === 'en' ? 'AI Study Tools' : 'Ferramentas de Estudo com IA'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  onClick={handleGenerateSummary}
                  disabled={loadingSummary}
                >
                  {loadingSummary && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  <Sparkles className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Generate Summary' : 'Gerar Resumo'}
                </Button>

                {/* Text-to-Speech Controls */}
                {isSupported && (
                  <>
                    {!isReading ? (
                      <>
                        <Button 
                          variant="outline" 
                          onClick={handleReadAloud}
                          disabled={allVerses.length === 0}
                        >
                          <Volume2 className="h-4 w-4 mr-2" />
                          {language === 'en' ? 'Read Aloud' : 'Ler em Voz Alta'}
                        </Button>
                        
                        {/* Continue from last position button */}
                        {canContinueFromLastPosition && (
                          <Button 
                            variant="outline" 
                            onClick={handleContinueFromLastPosition}
                            className="border-primary/50 text-primary hover:bg-primary/10"
                          >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            {language === 'en' ? 'Continue' : 'Continuar'} ({lastPosition?.reference?.split(' ').pop()})
                          </Button>
                        )}
                      </>
                    ) : (
                      <>
                        <Button 
                          variant="outline" 
                          onClick={isPaused ? resume : pause}
                        >
                          {isPaused ? (
                            <Play className="h-4 w-4 mr-2" />
                          ) : (
                            <Pause className="h-4 w-4 mr-2" />
                          )}
                          {isPaused 
                            ? (language === 'en' ? 'Resume' : 'Continuar')
                            : (language === 'en' ? 'Pause' : 'Pausar')
                          }
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={handleStop}
                        >
                          <Square className="h-4 w-4 mr-2" />
                          {language === 'en' ? 'Stop' : 'Parar'}
                        </Button>
                      </>
                    )}
                  </>
                )}

                {/* View Study Notes Button */}
                <Button
                  variant="outline"
                  onClick={() => setShowStudyNotes(!showStudyNotes)}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  {showStudyNotes 
                    ? (language === 'en' ? 'Hide Notes' : 'Ocultar Notas')
                    : (language === 'en' ? 'Study Notes' : 'Notas de Estudo')}
                </Button>

                {/* Word Lookup History */}
                <WordLookupHistory
                  history={wordHistory}
                  onSelectWord={handleWordClick}
                  onRemoveWord={removeFromHistory}
                  onClearHistory={clearWordHistory}
                  language={language}
                />

                {/* Q&A About Verses */}
                {fullText && reading && (
                  <VerseQA
                    versesText={fullText}
                    reference={reading.reference[language]}
                    language={language}
                  />
                )}

                {/* Highlight Color Selector */}
                <div className="flex items-center gap-2 ml-auto">
                  <Highlighter className="h-4 w-4 text-muted-foreground" />
                  <div className="flex gap-1">
                    {availableColors.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => setSelectedColor(color.name)}
                        className={cn(
                          "w-5 h-5 rounded-full border transition-transform hover:scale-110",
                          color.class,
                          selectedColor === color.name && "ring-2 ring-offset-1 ring-primary"
                        )}
                        title={highlightColorLabels[color.name]?.[language] || color.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Speed Control */}
              {isSupported && (
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Gauge className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {language === 'en' ? 'Speed' : 'Velocidade'}:
                    </span>
                    <span className="text-sm text-muted-foreground w-12">
                      {speed.toFixed(1)}x
                    </span>
                  </div>
                  <Slider
                    value={[speed]}
                    onValueChange={(value) => changeSpeed(value[0])}
                    min={0.5}
                    max={2.0}
                    step={0.1}
                    className="min-w-[140px] flex-1 max-w-[200px]"
                  />
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => changeSpeed(0.75)}
                      className={cn("text-xs px-2", speed === 0.75 && "bg-primary/10")}
                    >
                      0.75x
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => changeSpeed(1.0)}
                      className={cn("text-xs px-2", speed === 1.0 && "bg-primary/10")}
                    >
                      1x
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => changeSpeed(1.5)}
                      className={cn("text-xs px-2", speed === 1.5 && "bg-primary/10")}
                    >
                      1.5x
                    </Button>
                  </div>
                </div>
              )}

              {/* Reading Progress Indicator */}
              {isReading && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm flex items-center gap-2">
                    <Volume2 className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-pulse" />
                    <span className="text-blue-700 dark:text-blue-300">
                      {language === 'en' 
                        ? `Reading verse ${currentVerseIndex + 1} of ${allVerses.length}...` 
                        : `Lendo versículo ${currentVerseIndex + 1} de ${allVerses.length}...`}
                    </span>
                  </p>
                </div>
              )}

              {/* Summary Display */}
              {summary && (
                <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    {language === 'en' ? 'Summary' : 'Resumo'}
                  </h4>
                  <p className="text-sm leading-relaxed whitespace-pre-line">{summary}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Study Notes from Previous Days */}
        {showStudyNotes && (
          <StudyNotesViewer 
            language={language} 
            readingPlanType={readingPlanType}
            onNavigateToDay={(day) => navigate(`/read/${day}`)}
          />
        )}

        {/* Favorites for this day */}
        {favorites.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                {language === 'en' ? 'Favorite Verses' : 'Versículos Favoritos'} ({favorites.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {favorites.map((fav) => (
                  <div key={fav.id} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="font-semibold text-sm text-red-700 dark:text-red-300">{fav.verse_reference}</p>
                    <p className="text-sm mt-1">{fav.verse_text}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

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
              {isSaving ? (language === 'en' ? 'Saving...' : 'Salvando...') : (language === 'en' ? 'Save Note' : 'Salvar Anotação')}
            </Button>
          </CardContent>
        </Card>

        <Button className="w-full" variant={completed ? 'secondary' : 'default'} onClick={handleToggleComplete}><Check className="mr-2 h-4 w-4" />{language === 'pt' ? (completed ? 'Concluído' : 'Concluir') : (completed ? 'Completed' : 'Complete')}</Button>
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

      {/* Floating Audio Control */}
      <FloatingAudioControl
        isReading={isReading}
        isPaused={isPaused}
        currentVerseIndex={currentVerseIndex}
        totalVerses={allVerses.length}
        speed={speed}
        language={language}
        onPause={pause}
        onResume={resume}
        onStop={handleStop}
        onSpeedChange={changeSpeed}
      />
    </div>
  );
};

export default Reading;
