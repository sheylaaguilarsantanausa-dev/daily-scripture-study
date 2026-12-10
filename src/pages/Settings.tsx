import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Globe, LogOut, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import BookOrderList from '@/components/BookOrderList';

const Settings = () => {
  const navigate = useNavigate();
  const { language, readingPlanType, updateLanguage, updateReadingPlanType } = useProfile();
  const { signOut, user } = useAuth();
  const { toast } = useToast();

  const handleLanguageChange = async (value: 'en' | 'pt') => {
    await updateLanguage(value);
    toast({
      title: value === 'pt' ? 'Idioma atualizado' : 'Language updated',
      description: value === 'en' ? 'Bible text will now be in English' : 'O texto bíblico agora será em Português'
    });
  };

  const handlePlanTypeChange = async (value: 'straight' | 'chronological') => {
    await updateReadingPlanType(value);
    toast({
      title: language === 'pt' ? 'Plano de leitura atualizado' : 'Reading plan updated',
      description: value === 'straight' 
        ? (language === 'pt' ? 'Leitura sequencial de Gênesis a Apocalipse' : 'Now reading straight through Genesis to Revelation') 
        : (language === 'pt' ? 'Leitura em ordem cronológica' : 'Now reading in chronological order')
    });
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
          <h1 className="text-xl font-bold">{language === 'en' ? 'Settings' : 'Configurações'}</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Reading Plan Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              {language === 'en' ? 'Reading Plan Type' : 'Tipo de Plano de Leitura'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Choose how you want to read through the Bible'
                : 'Escolha como você quer ler a Bíblia'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="planType">{language === 'en' ? 'Plan Type' : 'Tipo de Plano'}</Label>
              <Select value={readingPlanType} onValueChange={handlePlanTypeChange}>
                <SelectTrigger id="planType" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="straight">
                    {language === 'en' ? 'Straight Through (Genesis to Revelation)' : 'Sequencial (Gênesis a Apocalipse)'}
                  </SelectItem>
                  <SelectItem value="chronological">
                    {language === 'en' ? 'Chronological Order' : 'Ordem Cronológica'}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground mt-2">
                {readingPlanType === 'straight' 
                  ? (language === 'en' 
                    ? 'Read the Bible from beginning to end, book by book.'
                    : 'Leia a Bíblia do início ao fim, livro por livro.')
                  : (language === 'en' 
                    ? 'Read the Bible in the order events occurred historically.'
                    : 'Leia a Bíblia na ordem em que os eventos ocorreram historicamente.')}
              </p>
            </div>
          </CardContent>
        </Card>

       {/* Book Order List */}
       <BookOrderList planType={readingPlanType} language={language} onBookClick={(day) => navigate(`/read/${day}`)} />

        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              {language === 'en' ? 'Bible Language' : 'Idioma da Bíblia'}
            </CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Choose the language for Bible text'
                : 'Escolha o idioma do texto bíblico'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="language">{language === 'en' ? 'Language' : 'Idioma'}</Label>
              <Select value={language} onValueChange={handleLanguageChange}>
                <SelectTrigger id="language" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English (KJV)</SelectItem>
                  <SelectItem value="pt">Português (Bíblia Livre)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Account Settings */}
        <Card>
          <CardHeader>
            <CardTitle>{language === 'en' ? 'Account' : 'Conta'}</CardTitle>
            <CardDescription>
              {language === 'en' 
                ? 'Manage your account settings'
                : 'Gerencie as configurações da sua conta'}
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
              {language === 'en' ? 'Sign Out' : 'Sair'}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Settings;
