import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Heart, Highlighter, BookOpen, Book, ScrollText, ExternalLink, Play, Pause, Lightbulb, Loader2 } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { highlightColorLabels } from '@/hooks/useTextHighlight';

interface InteractiveVerseProps {
  verseNumber: number;
  text: string;
  reference: string;
  isCurrentlyReading: boolean;
  currentWordIndex: number;
  isFavorite: boolean;
  isHighlighted: boolean;
  highlightClass: string;
  onToggleFavorite: () => void;
  onToggleHighlight: () => void;
  onWordClick: (word: string) => void;
  onReferenceClick?: (reference: string) => void;
  onStartReadingFromHere?: () => void;
  onPauseReading?: () => void;
  onResumeReading?: () => void;
  onExplainVerse?: () => void;
  isReadingActive?: boolean;
  isPaused?: boolean;
  isExplaining?: boolean;
  verseExplanation?: string | null;
  synonymLoading: boolean;
  synonymResult: { word: string; synonyms: string[]; definition: string; biblicalMeaning?: string; references?: { reference: string; context: string }[] } | null;
  language: 'en' | 'pt';
  availableColors: { name: string; class: string }[];
  selectedColor: string;
  onColorChange: (color: string) => void;
}

export const InteractiveVerse = ({
  verseNumber,
  text,
  reference,
  isCurrentlyReading,
  currentWordIndex,
  isFavorite,
  isHighlighted,
  highlightClass,
  onToggleFavorite,
  onToggleHighlight,
  onWordClick,
  onReferenceClick,
  onStartReadingFromHere,
  onPauseReading,
  onResumeReading,
  onExplainVerse,
  isReadingActive,
  isPaused,
  isExplaining,
  verseExplanation,
  synonymLoading,
  synonymResult,
  language,
  availableColors,
  selectedColor,
  onColorChange
}: InteractiveVerseProps) => {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const verseRef = useRef<HTMLDivElement>(null);

  const words = text.split(/(\s+)/);

  const handleWordClick = (word: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanWord = word.replace(/[^\w\s]/gi, '').trim();
    if (cleanWord.length > 2) {
      setSelectedWord(cleanWord);
      setPopoverOpen(true);
      onWordClick(cleanWord);
    }
  };

  // Auto-scroll to current reading verse
  useEffect(() => {
    if (isCurrentlyReading && verseRef.current) {
      verseRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isCurrentlyReading]);

  let wordIdx = 0;

  return (
    <div 
      ref={verseRef}
      className={cn(
        "group relative rounded-lg px-2 py-1 -mx-2 transition-all duration-300",
        isCurrentlyReading && "bg-blue-100 dark:bg-blue-900/40 ring-2 ring-blue-400",
        isHighlighted && !isCurrentlyReading && highlightClass,
        isFavorite && !isHighlighted && !isCurrentlyReading && "bg-red-50 dark:bg-red-900/20"
      )}
    >
      <div className="flex flex-wrap items-start gap-1 sm:flex-nowrap">
        <sup className="text-xs text-muted-foreground font-bold mr-1 pt-1 select-none">{verseNumber}</sup>
        
        <span className="flex-1">
          {words.map((segment, idx) => {
            const isSpace = /^\s+$/.test(segment);
            if (isSpace) {
              return <span key={idx}>{segment}</span>;
            }
            
            const currentIdx = wordIdx;
            wordIdx++;
            
            const isCurrentWord = isCurrentlyReading && currentIdx === currentWordIndex;
            
            return (
              <Popover key={idx} open={popoverOpen && selectedWord === segment.replace(/[^\w\s]/gi, '').trim()}>
                <PopoverTrigger asChild>
                  <span
                    onClick={(e) => handleWordClick(segment, e)}
                    className={cn(
                      "cursor-pointer hover:bg-primary/10 rounded px-0.5 transition-all",
                      isCurrentWord && "bg-yellow-300 dark:bg-yellow-600 font-semibold scale-105"
                    )}
                  >
                    {segment}
                  </span>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-3 max-h-96 overflow-y-auto" onPointerDownOutside={() => setPopoverOpen(false)}>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        {selectedWord}
                      </h4>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setPopoverOpen(false)}
                        className="h-6 w-6 p-0"
                      >
                        ×
                      </Button>
                    </div>
                    
                    {synonymLoading ? (
                      <div className="flex items-center gap-2 py-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm text-muted-foreground">
                          {language === 'en' ? 'Analyzing word...' : 'Analisando palavra...'}
                        </span>
                      </div>
                    ) : synonymResult ? (
                      <div className="space-y-3">
                        {/* Definition */}
                        {synonymResult.definition && (
                          <div className="pb-2 border-b">
                            <p className="text-xs text-muted-foreground italic">
                              {synonymResult.definition}
                            </p>
                          </div>
                        )}
                        
                        {/* Biblical Meaning */}
                        {synonymResult.biblicalMeaning && (
                          <div className="pb-2 border-b">
                            <p className="text-xs font-medium mb-1 flex items-center gap-1">
                              <ScrollText className="h-3 w-3" />
                              {language === 'en' ? 'Biblical Meaning:' : 'Significado Bíblico:'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {synonymResult.biblicalMeaning}
                            </p>
                          </div>
                        )}
                        
                        {/* Synonyms */}
                        <div className="pb-2 border-b">
                          <p className="text-xs font-medium mb-1">
                            {language === 'en' ? 'Synonyms:' : 'Sinônimos:'}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {synonymResult.synonyms.map((syn, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {syn}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        {/* Bible References */}
                        {synonymResult.references && synonymResult.references.length > 0 && (
                          <div>
                            <p className="text-xs font-medium mb-1 flex items-center gap-1">
                              <Book className="h-3 w-3" />
                              {language === 'en' ? 'Related Verses:' : 'Versículos Relacionados:'}
                            </p>
                            <div className="space-y-1.5">
                              {synonymResult.references.map((ref, i) => (
                                <div key={i} className="text-xs bg-muted/50 rounded p-1.5">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onReferenceClick?.(ref.reference);
                                    }}
                                    className="font-medium text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    {ref.reference}
                                    <ExternalLink className="h-2.5 w-2.5" />
                                  </button>
                                  <span className="text-muted-foreground ml-1">— {ref.context}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {language === 'en' ? 'Click to analyze word' : 'Clique para analisar a palavra'}
                      </p>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            );
          })}
        </span>

        {/* Action buttons */}
        <div className={cn(
          "flex basis-full sm:basis-auto justify-end items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity",
          (isFavorite || isHighlighted || verseExplanation) && "sm:opacity-100"
        )}>
          {/* Play/Pause button */}
          {isReadingActive && isCurrentlyReading ? (
            // Show pause/resume for the current verse being read
            isPaused ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onResumeReading?.();
                }}
                className="p-1 rounded hover:bg-muted"
                title={language === 'en' ? 'Resume reading' : 'Continuar leitura'}
              >
                <Play className="h-4 w-4 text-primary" />
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPauseReading?.();
                }}
                className="p-1 rounded hover:bg-muted"
                title={language === 'en' ? 'Pause reading' : 'Pausar leitura'}
              >
                <Pause className="h-4 w-4 text-primary" />
              </button>
            )
          ) : !isReadingActive && onStartReadingFromHere ? (
            // Show play button when not reading
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStartReadingFromHere();
              }}
              className="p-1 rounded hover:bg-muted"
              title={language === 'en' ? 'Start reading from here' : 'Começar leitura daqui'}
            >
              <Play className="h-4 w-4 text-primary" />
            </button>
          ) : null}
          
          {/* Explain verse button */}
          {onExplainVerse && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onExplainVerse();
              }}
              className="p-1 rounded hover:bg-muted"
              title={language === 'en' ? 'Explain this verse' : 'Explicar este versículo'}
              disabled={isExplaining}
            >
              {isExplaining ? (
                <Loader2 className="h-4 w-4 text-amber-500 animate-spin" />
              ) : (
                <Lightbulb 
                  className={cn(
                    "h-4 w-4 transition-colors",
                    verseExplanation ? "fill-amber-400 text-amber-500" : "text-muted-foreground hover:text-amber-500"
                  )} 
                />
              )}
            </button>
          )}
          
          <button
            onClick={onToggleFavorite}
            className="p-1 rounded hover:bg-muted"
            title={language === 'en' ? 'Toggle favorite' : 'Favoritar'}
          >
            <Heart 
              className={cn(
                "h-4 w-4",
                isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground"
              )} 
            />
          </button>
          
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="p-1 rounded hover:bg-muted"
                title={language === 'en' ? 'Highlight' : 'Destacar'}
              >
                <Highlighter 
                  className={cn(
                    "h-4 w-4",
                    isHighlighted ? "text-primary" : "text-muted-foreground"
                  )} 
                />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2">
              <div className="flex gap-1">
                {availableColors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => {
                      onColorChange(color.name);
                      onToggleHighlight();
                    }}
                    className={cn(
                      "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
                      color.class,
                      selectedColor === color.name && "ring-2 ring-offset-2 ring-primary"
                    )}
                    title={highlightColorLabels[color.name]?.[language] || color.name}
                  />
                ))}
                {isHighlighted && (
                  <button
                    onClick={onToggleHighlight}
                    className="w-6 h-6 rounded-full border-2 border-dashed border-muted-foreground flex items-center justify-center hover:bg-muted"
                    title={language === 'en' ? 'Remove highlight' : 'Remover destaque'}
                  >
                    <span className="text-xs">×</span>
                  </button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      
      {/* Verse explanation display */}
      {verseExplanation && (
        <div className="mt-2 ml-5 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-amber-900 dark:text-amber-100 leading-relaxed whitespace-pre-wrap">
              {verseExplanation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
