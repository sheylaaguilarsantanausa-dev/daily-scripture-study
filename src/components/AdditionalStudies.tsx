import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { User, BookOpen, ScrollText } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useToast } from '@/hooks/use-toast';
import { bibleCharacters, getCharactersByCategory, categoryLabels, CharacterCategory, getCharacterName } from '@/data/bibleCharacters';
import { apocryphalBooks, categoryNames } from '@/data/apocryphalBooks';
import ApocryphalCard from './ApocryphalCard';
import ApocryphalSearch from './ApocryphalSearch';
import BibleStories from './BibleStories';
import BibleSearch from './BibleSearch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const AdditionalStudies = () => {
  const navigate = useNavigate();
  const { language, characterStudy, updateCharacterStudy } = useProfile();
  const { toast } = useToast();

  const ancientApocryphal = apocryphalBooks.filter(book => book.category === 'ancient');
  const gospelApocryphal = apocryphalBooks.filter(book => book.category === 'gospel');

  const handleCharacterChange = async (value: string) => {
    const characterId = value === 'none' ? null : value;
    await updateCharacterStudy(characterId);
    
    if (characterId) {
      const character = bibleCharacters.find(c => c.id === characterId);
      toast({
        title: language === 'en' ? 'Character study selected' : 'Estudo de personagem selecionado',
        description: language === 'en' 
          ? `Study the life of ${character?.name}`
          : `Estude a vida de ${character ? getCharacterName(character, language) : ""}`
      });
    }
  };

  return (
    <Tabs defaultValue="search" className="space-y-4">
      <TabsList className="grid grid-cols-3 w-full">
        <TabsTrigger value="search">{language === 'pt' ? 'Buscar' : 'Search'}</TabsTrigger>
        <TabsTrigger value="characters">{language === 'pt' ? 'Personagens' : 'Characters'}</TabsTrigger>
        <TabsTrigger value="apocrypha">{language === 'pt' ? 'Apócrifos' : 'Apocrypha'}</TabsTrigger>
      </TabsList>
      <TabsContent value="search" className="space-y-4">
      {/* Bible Search */}
      <BibleSearch language={language} />

      {/* Bible Stories */}
      <BibleStories language={language} />

      </TabsContent>
      <TabsContent value="characters">

      {/* Character Study Section */}
      <Card>
        <CardHeader className="p-4">
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {language === 'en' ? 'Character Study' : 'Estudo de Personagem'}
          </CardTitle>
          <CardDescription>
            {language === 'en' 
              ? 'Study the life of biblical characters through key verses and deep topics'
              : 'Estude a vida de personagens bíblicos através de versículos-chave e tópicos aprofundados'}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="character">
                {language === 'en' ? 'Select Character' : 'Selecione o Personagem'}
              </Label>
              <Select value={characterStudy || 'none'} onValueChange={handleCharacterChange}>
                <SelectTrigger id="character" className="w-full">
                  <SelectValue placeholder={language === 'en' ? 'Choose a character...' : 'Escolha um personagem...'} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    {language === 'en' ? '— No character selected —' : '— Nenhum personagem selecionado —'}
                  </SelectItem>
                  {(Object.keys(getCharactersByCategory()) as CharacterCategory[]).map((category) => {
                    const chars = getCharactersByCategory()[category];
                    if (chars.length === 0) return null;
                    return (
                      <div key={category}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                          {categoryLabels[category][language]}
                        </div>
                        {chars.map((char) => (
                          <SelectItem key={char.id} value={char.id}>
                            {getCharacterName(char, language)}
                          </SelectItem>
                        ))}
                      </div>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            
            {characterStudy && (
              <div className="pt-2">
                <p className="text-sm text-muted-foreground mb-3">
                  {bibleCharacters.find(c => c.id === characterStudy)?.description[language]}
                </p>
                <Button onClick={() => navigate('/character-study')} className="w-full">
                  {language === 'en' ? 'Start Character Study' : 'Iniciar Estudo do Personagem'}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      </TabsContent>
      <TabsContent value="apocrypha" className="space-y-4">
      <ApocryphalSearch language={language} />
      {/* Ancient Apocryphal Section */}
      <Card>
        <CardHeader className="p-4">
          <CardTitle className="flex items-center gap-2">
            <ScrollText className="h-5 w-5" />
            {categoryNames.ancient[language]}
          </CardTitle>
          <CardDescription>
            {language === 'en' 
              ? 'Ancient Jewish and early writings not included in the Protestant canon'
              : 'Escritos judaicos antigos não incluídos no cânone protestante'}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="grid gap-3 md:grid-cols-2">
            {ancientApocryphal.map(book => (
              <ApocryphalCard key={book.id} book={book} language={language} />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Apocryphal Gospels Section */}
      <Card>
        <CardHeader className="p-4">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {categoryNames.gospel[language]}
          </CardTitle>
          <CardDescription>
            {language === 'en' 
              ? 'Early Christian writings about Jesus not included in the New Testament'
              : 'Escritos cristãos primitivos sobre Jesus não incluídos no Novo Testamento'}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="grid gap-3 md:grid-cols-2">
            {gospelApocryphal.map(book => (
              <ApocryphalCard key={book.id} book={book} language={language} />
            ))}
          </div>
        </CardContent>
      </Card>
    </TabsContent>
    </Tabs>
  );
};

export default AdditionalStudies;
