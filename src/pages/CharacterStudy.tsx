import { getCharacterName } from '@/data/bibleCharacters';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useProfile } from '@/hooks/useProfile';
import { useCharacterStudy } from '@/hooks/useCharacterStudy';
import { useFavoriteVerses } from '@/hooks/useFavoriteVerses';
import { ArrowLeft, Loader2, Heart, User, BookOpen, Sparkles, ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import CharacterTopicCard from '@/components/CharacterTopicCard';
import FamilyTreeDiagram from '@/components/FamilyTreeDiagram';

const CharacterStudy = () => {
  const navigate = useNavigate();
  const { language, characterStudy } = useProfile();
  const { verses, biography, topics, genealogy, apocryphalInfo, apocryphalLoading, loading, error, fetchVersesForCharacter, fetchApocryphalInfo, characters } = useCharacterStudy();
  const { addFavorite, removeFavorite, isFavorite, getFavoriteId } = useFavoriteVerses(0); // 0 for character study
  const { toast } = useToast();

  const selectedCharacter = characters.find(c => c.id === characterStudy);

  useEffect(() => {
    if (selectedCharacter) {
      fetchVersesForCharacter(selectedCharacter);
    }
  }, [selectedCharacter, fetchVersesForCharacter]);

  const handleToggleFavorite = async (reference: string, text: string) => {
    const existingId = getFavoriteId(reference);
    
    if (existingId) {
      await removeFavorite(existingId);
      toast({ title: language === 'en' ? 'Removed from favorites' : 'Removido dos favoritos' });
    } else {
      await addFavorite(0, reference, text); // 0 for character study
      toast({ title: language === 'en' ? 'Added to favorites! ❤️' : 'Adicionado aos favoritos! ❤️' });
    }
  };

  if (!characterStudy || !selectedCharacter) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
        <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">
              {language === 'en' ? 'Character Study' : 'Estudo de Personagem'}
            </h1>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">
                {language === 'en' ? 'No Character Selected' : 'Nenhum Personagem Selecionado'}
              </h2>
              <p className="text-muted-foreground mb-4">
                {language === 'en' 
                  ? 'Go to Settings to select a biblical character to study.'
                  : 'Vá para Configurações para selecionar um personagem bíblico para estudar.'}
              </p>
              <Button onClick={() => navigate('/settings')}>
                {language === 'en' ? 'Go to Settings' : 'Ir para Configurações'}
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">{getCharacterName(selectedCharacter, language)}</h1>
            <p className="text-sm text-muted-foreground">
              {selectedCharacter.description[language]}
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Biography Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {language === 'en' ? 'About' : 'Sobre'} {getCharacterName(selectedCharacter, language)}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Life summary, significance and spiritual lessons'
                : 'Resumo de vida, importância e lições espirituais'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {language === 'en' ? 'Loading biography...' : 'Carregando biografia...'}
                </span>
              </div>
            ) : biography ? (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {biography.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="text-sm leading-relaxed mb-3 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : error ? (
              <p className="text-center text-muted-foreground py-4">
                {language === 'en' 
                  ? 'Biography not available.'
                  : 'Biografia não disponível.'}
              </p>
            ) : null}
          </CardContent>
        </Card>

        {/* Deep Study Topics */}
        {!loading && topics.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                {language === 'en' ? 'Deep Study Topics' : 'Tópicos de Estudo Aprofundado'}
              </CardTitle>
              <CardDescription>
                {language === 'en' 
                  ? 'Click on a topic to explore it in detail'
                  : 'Clique em um tópico para explorá-lo em detalhes'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2">
                {topics.map((topic, idx) => (
                  <CharacterTopicCard
                    key={idx}
                    topic={topic}
                    characterName={getCharacterName(selectedCharacter, language)}
                    language={language}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Genealogy Tree */}
        <FamilyTreeDiagram
          genealogy={genealogy}
          characterName={getCharacterName(selectedCharacter, language)}
          language={language}
          loading={loading}
        />

        {/* What the Apocryphal Says */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScrollText className="h-5 w-5" />
              {language === 'en' ? 'What the Apocryphal Says' : 'O Que os Apócrifos Dizem'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? `Information about ${getCharacterName(selectedCharacter, language)} from apocryphal texts and ancient writings`
                : `Informações sobre ${getCharacterName(selectedCharacter, language)} dos textos apócrifos e escritos antigos`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {apocryphalInfo ? (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {apocryphalInfo.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="text-sm leading-relaxed mb-3 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : apocryphalLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {language === 'en' ? 'Loading apocryphal information...' : 'Carregando informações apócrifas...'}
                </span>
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-muted-foreground mb-4">
                  {language === 'en' 
                    ? 'Click below to discover what the apocryphal books say about this character'
                    : 'Clique abaixo para descobrir o que os livros apócrifos dizem sobre este personagem'}
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => fetchApocryphalInfo(selectedCharacter.name)}
                  disabled={apocryphalLoading}
                >
                  <ScrollText className="h-4 w-4 mr-2" />
                  {language === 'en' ? 'Load Apocryphal Info' : 'Carregar Info Apócrifa'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Key Verses Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              {language === 'en' ? 'Key Verses' : 'Versículos Principais'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? `Important passages about ${getCharacterName(selectedCharacter, language)} in the Bible`
                : `Passagens importantes sobre ${getCharacterName(selectedCharacter, language)} na Bíblia`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">
                  {language === 'en' ? 'Loading verses...' : 'Carregando versículos...'}
                </span>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-destructive">{error}</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => fetchVersesForCharacter(selectedCharacter)}
                >
                  {language === 'en' ? 'Try Again' : 'Tentar Novamente'}
                </Button>
              </div>
            ) : verses.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                {language === 'en' 
                  ? 'No verses found. Try again later.'
                  : 'Nenhum versículo encontrado. Tente novamente mais tarde.'}
              </p>
            ) : (
              <div className="space-y-4">
                {verses.map((verse, idx) => {
                  const isVerseFavorite = isFavorite(verse.reference);
                  
                  return (
                    <div 
                      key={`${verse.reference}-${idx}`}
                      className={cn(
                        "p-4 rounded-lg border transition-colors",
                        isVerseFavorite 
                          ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                          : "bg-muted/50 border-border"
                      )}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <p className="font-semibold text-primary mb-1">
                            {verse.reference}
                          </p>
                          {verse.context && (
                            <p className="text-xs text-muted-foreground mb-2 italic">
                              {verse.context}
                            </p>
                          )}
                          <p className="text-sm leading-relaxed">{verse.text}</p>
                        </div>
                        <button
                          onClick={() => handleToggleFavorite(verse.reference, verse.text)}
                          className="p-2 rounded hover:bg-muted transition-colors"
                        >
                          <Heart 
                            className={cn(
                              "h-5 w-5",
                              isVerseFavorite ? "fill-red-500 text-red-500" : "text-muted-foreground"
                            )} 
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CharacterStudy;
