import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Globe, LogOut, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Settings = () => {
  const navigate = useNavigate();
  const { language, readingPlanType, updateLanguage, updateReadingPlanType } = useProfile();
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
