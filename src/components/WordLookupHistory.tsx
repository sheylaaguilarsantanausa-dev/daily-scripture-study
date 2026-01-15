import { Clock, X, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

interface LookupHistoryItem {
  word: string;
  definition: string;
  biblicalMeaning?: string;
  synonyms: string[];
  timestamp: number;
}

interface WordLookupHistoryProps {
  history: LookupHistoryItem[];
  onSelectWord: (word: string) => void;
  onRemoveWord: (word: string) => void;
  onClearHistory: () => void;
  language: 'en' | 'pt';
}

export const WordLookupHistory = ({
  history,
  onSelectWord,
  onRemoveWord,
  onClearHistory,
  language
}: WordLookupHistoryProps) => {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return language === 'en' ? 'Just now' : 'Agora';
    if (diffMins < 60) return language === 'en' ? `${diffMins}m ago` : `${diffMins}m atrás`;
    if (diffHours < 24) return language === 'en' ? `${diffHours}h ago` : `${diffHours}h atrás`;
    return language === 'en' ? `${diffDays}d ago` : `${diffDays}d atrás`;
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="relative">
          <Clock className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Word History' : 'Histórico'}
          {history.length > 0 && (
            <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-xs">
              {history.length}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[350px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {language === 'en' ? 'Word Lookup History' : 'Histórico de Palavras'}
            </span>
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearHistory}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                {language === 'en' ? 'Clear' : 'Limpar'}
              </Button>
            )}
          </SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="h-[calc(100vh-100px)] mt-4">
          {history.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">
                {language === 'en' 
                  ? 'No words looked up yet. Click on any word while reading to see its meaning.'
                  : 'Nenhuma palavra pesquisada ainda. Clique em qualquer palavra durante a leitura para ver seu significado.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3 pr-4">
              {history.map((item, index) => (
                <div 
                  key={`${item.word}-${index}`}
                  className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => onSelectWord(item.word)}
                      className="text-left flex-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-primary">{item.word}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(item.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {item.definition}
                      </p>
                      {item.synonyms.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {item.synonyms.slice(0, 3).map((syn, i) => (
                            <Badge key={i} variant="secondary" className="text-xs px-1.5 py-0">
                              {syn}
                            </Badge>
                          ))}
                          {item.synonyms.length > 3 && (
                            <span className="text-xs text-muted-foreground">
                              +{item.synonyms.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveWord(item.word)}
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
