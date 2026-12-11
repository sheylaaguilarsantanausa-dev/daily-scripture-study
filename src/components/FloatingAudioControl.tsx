import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, Square, Volume2, Gauge, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface FloatingAudioControlProps {
  isReading: boolean;
  isPaused: boolean;
  currentVerseIndex: number;
  totalVerses: number;
  speed: number;
  language: string;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSpeedChange: (speed: number) => void;
}

export const FloatingAudioControl = ({
  isReading,
  isPaused,
  currentVerseIndex,
  totalVerses,
  speed,
  language,
  onPause,
  onResume,
  onStop,
  onSpeedChange,
}: FloatingAudioControlProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isReading) return null;

  const progress = totalVerses > 0 ? ((currentVerseIndex + 1) / totalVerses) * 100 : 0;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md animate-in slide-in-from-bottom-4 duration-300">
      {/* Progress bar at the top */}
      <div className="h-1 bg-muted rounded-t-lg overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      <div className="bg-card/95 backdrop-blur-md border border-border rounded-b-lg shadow-lg">
        {/* Main controls */}
        <div className="p-3 flex items-center gap-3">
          {/* Play/Pause button */}
          <Button
            size="icon"
            variant="default"
            onClick={isPaused ? onResume : onPause}
            className="h-10 w-10 rounded-full"
          >
            {isPaused ? (
              <Play className="h-5 w-5" />
            ) : (
              <Pause className="h-5 w-5" />
            )}
          </Button>

          {/* Progress info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-primary animate-pulse" />
              <span className="text-sm font-medium truncate">
                {language === 'en' 
                  ? `Verse ${currentVerseIndex + 1} of ${totalVerses}` 
                  : `Versículo ${currentVerseIndex + 1} de ${totalVerses}`}
              </span>
            </div>
            <div className="text-xs text-muted-foreground">
              {speed.toFixed(1)}x {language === 'en' ? 'speed' : 'velocidade'}
            </div>
          </div>

          {/* Stop button */}
          <Button
            size="icon"
            variant="ghost"
            onClick={onStop}
            className="h-8 w-8"
          >
            <Square className="h-4 w-4" />
          </Button>

          {/* Expand toggle */}
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-8 w-8"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Expanded controls */}
        {isExpanded && (
          <div className="px-3 pb-3 pt-0 border-t border-border/50">
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Gauge className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground w-14">
                {speed.toFixed(1)}x
              </span>
              <Slider
                value={[speed]}
                onValueChange={(value) => onSpeedChange(value[0])}
                min={0.5}
                max={2.0}
                step={0.1}
                className="min-w-[140px] flex-1"
              />
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSpeedChange(0.75)}
                  className={cn("text-xs px-2 h-7", speed === 0.75 && "bg-primary/10")}
                >
                  0.75x
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSpeedChange(1.0)}
                  className={cn("text-xs px-2 h-7", speed === 1.0 && "bg-primary/10")}
                >
                  1x
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSpeedChange(1.5)}
                  className={cn("text-xs px-2 h-7", speed === 1.5 && "bg-primary/10")}
                >
                  1.5x
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
