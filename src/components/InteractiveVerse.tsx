import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Heart, Highlighter, BookOpen } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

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
  synonymLoading: boolean;
  synonymResult: { word: string; synonyms: string[]; definition: string } | null;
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
      <div className="flex items-start gap-1">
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
                <PopoverContent className="w-72 p-3" onPointerDownOutside={() => setPopoverOpen(false)}>
                  <div className="space-y-2">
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
                          {language === 'en' ? 'Finding synonyms...' : 'Buscando sinônimos...'}
                        </span>
                      </div>
                    ) : synonymResult ? (
                      <div className="space-y-2">
                        {synonymResult.definition && (
                          <p className="text-xs text-muted-foreground italic">
                            {synonymResult.definition}
                          </p>
                        )}
                        <div>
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
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {language === 'en' ? 'Click to find synonyms' : 'Clique para encontrar sinônimos'}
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
          "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
          (isFavorite || isHighlighted) && "opacity-100"
        )}>
          <button
            onClick={onToggleFavorite}
            className="p-1 rounded hover:bg-muted"
            title={language === 'en' ? 'Toggle favorite' : 'Favoritar'}
          >
            <Heart 
              className={cn(
                "h-4 w-4",
                isFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground"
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
                    title={color.name}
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
    </div>
  );
};
