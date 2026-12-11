import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Book, Loader2, Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { invokeBibleAI } from '@/lib/bibleAI';
import { bibleStories, storyCategories } from '@/data/bibleStories';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';

interface BibleStoriesProps {
  language: 'en' | 'pt';
}

const BibleStories = ({ language }: BibleStoriesProps) => {
  const [selectedStory, setSelectedStory] = useState<string>('');
  const [storyContent, setStoryContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { isSpeaking, isPaused, isSupported, speak, pause, resume, stop } = useTextToSpeech({ language });

  const oldTestamentStories = bibleStories.filter(s => s.category === 'old-testament');
  const newTestamentStories = bibleStories.filter(s => s.category === 'new-testament');

  const handleStorySelect = async (storyId: string) => {
    setSelectedStory(storyId);
    if (!storyId) {
      setStoryContent('');
      stop();
      return;
    }

    const story = bibleStories.find(s => s.id === storyId);
    if (!story) return;

    setLoading(true);
    stop();
    
    try {
      const { data, error } = await invokeBibleAI('bible-ai', {
        body: {
          type: 'bible-story',
          searchTerms: story.name[language],
          language
        }
      });
      
      if (error) throw error;
      setStoryContent(data?.story || '');
    } catch (err) {
      console.error('Error fetching story:', err);
      setStoryContent(language === 'en' 
        ? 'Failed to load story. Please try again.' 
        : 'Falha ao carregar história. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleReadAloud = () => {
    if (isSpeaking && !isPaused) {
      pause();
    } else if (isSpeaking && isPaused) {
      resume();
    } else {
      speak(storyContent);
    }
  };

  const selectedStoryData = bibleStories.find(s => s.id === selectedStory);

  return (
    <Card>
      <CardHeader className="p-4 pb-3">
        <CardTitle className="flex items-center gap-2">
          <Book className="h-5 w-5" />
          {language === 'en' ? 'Bible Stories' : 'Histórias da Bíblia'}
        </CardTitle>
        <CardDescription>
          {language === 'en' 
            ? 'Explore famous stories from the Bible'
            : 'Explore histórias famosas da Bíblia'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        <Select value={selectedStory} onValueChange={handleStorySelect}>
          <SelectTrigger>
            <SelectValue placeholder={language === 'en' ? 'Select a story...' : 'Selecione uma história...'} />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
              {storyCategories['old-testament'][language]}
            </div>
            {oldTestamentStories.map(story => (
              <SelectItem key={story.id} value={story.id}>
                {story.name[language]}
              </SelectItem>
            ))}
            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50 mt-1">
              {storyCategories['new-testament'][language]}
            </div>
            {newTestamentStories.map(story => (
              <SelectItem key={story.id} value={story.id}>
                {story.name[language]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedStoryData && !loading && !storyContent && (
          <p className="text-sm text-muted-foreground">
            {selectedStoryData.shortDescription[language]}
          </p>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              {language === 'en' ? 'Loading story...' : 'Carregando história...'}
            </span>
          </div>
        )}

        {storyContent && !loading && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{selectedStoryData?.name[language]}</h3>
              {isSupported && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleReadAloud}
                  >
                    {isSpeaking && !isPaused ? (
                      <>
                        <Pause className="h-4 w-4 mr-1" />
                        {language === 'en' ? 'Pause' : 'Pausar'}
                      </>
                    ) : isSpeaking && isPaused ? (
                      <>
                        <Play className="h-4 w-4 mr-1" />
                        {language === 'en' ? 'Resume' : 'Continuar'}
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 mr-1" />
                        {language === 'en' ? 'Read Aloud' : 'Ler em Voz Alta'}
                      </>
                    )}
                  </Button>
                  {isSpeaking && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={stop}
                    >
                      <VolumeX className="h-4 w-4 mr-1" />
                      {language === 'en' ? 'Stop' : 'Parar'}
                    </Button>
                  )}
                </div>
              )}
            </div>
            <ScrollArea className="h-[300px]">
              <div className="pr-4 space-y-3 text-sm leading-relaxed whitespace-pre-line">
                {storyContent}
              </div>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BibleStories;
