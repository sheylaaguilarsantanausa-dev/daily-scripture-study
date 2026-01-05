import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Globe, LogOut, BookOpen, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { bibleCharacters, getCharactersByCategory, categoryLabels, CharacterCategory } from '@/data/bibleCharacters';

const Settings = () => {
  const navigate = useNavigate();
  const { language, readingPlanType, characterStudy, updateLanguage, updateReadingPlanType, updateCharacterStudy } = useProfile();
  const { signOut, user } = useAuth();
  const { toast } = useToast();

  const handleLanguageChange = async (value: 'en' | 'pt') => {
    await updateLanguage(value);
    toast({
      title: 'Language updated',
      description: value === 'en' ? 'Bible text will now be in English' : 'O texto bíblico agora será em Português'
    });
  };

  const handlePlanTypeChange = async (value: 'straight' | 'chronological') => {
    await updateReadingPlanType(value);
    toast({
      title: 'Reading plan updated',
      description: value === 'straight' 
        ? 'Now reading straight through Genesis to Revelation' 
        : 'Now reading in chronological order'
    });
  };

  const handleCharacterChange = async (value: string) => {
    const characterId = value === 'none' ? null : value;
    await updateCharacterStudy(characterId);
    
    if (characterId) {
      const character = bibleCharacters.find(c => c.id === characterId);
      toast({
        title: language === 'en' ? 'Character study selected' : 'Estudo de personagem selecionado',
        description: language === 'en' 
          ? `Study the life of ${character?.name}`
          : `Estude a vida de ${character?.name}`
      });
    } else {
      toast({
        title: language === 'en' ? 'Character study cleared' : 'Estudo de personagem limpo',
      });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Settings</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Reading Plan Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Reading Plan Type
            </CardTitle>
            <CardDescription>
              Choose how you want to read through the Bible
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="planType">Plan Type</Label>
              <Select value={readingPlanType} onValueChange={handlePlanTypeChange}>
                <SelectTrigger id="planType" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="straight">Straight Through (Genesis to Revelation)</SelectItem>
                  <SelectItem value="chronological">Chronological Order</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-2">
                {readingPlanType === 'straight' 
                  ? 'Read the Bible from beginning to end, book by book.'
                  : 'Read the Bible in the order events occurred historically.'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Character Study */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {language === 'en' ? 'Character Study' : 'Estudo de Personagem'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Study the life of biblical characters through key verses'
                : 'Estude a vida de personagens bíblicos através de versículos-chave'}
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                              {char.name}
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

        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Bible Language
            </CardTitle>
            <CardDescription>
              Choose the language for Bible text
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger id="language" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English (KJV)</SelectItem>
                  <SelectItem value="pt">Português (Almeida)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Account Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              Manage your account settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Email</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <Button variant="destructive" onClick={handleSignOut} className="w-full">
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Settings;
