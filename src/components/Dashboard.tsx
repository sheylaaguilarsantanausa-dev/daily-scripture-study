import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useProfile } from '@/hooks/useProfile';
import { getSelectedReading } from '@/data/selectedReadingPlan';
import { BookOpen, Flame, Target, Calendar, Settings, LogOut, GraduationCap } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import AdditionalStudies from '@/components/AdditionalStudies';

const Dashboard = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { getProgress, getStreak, isCompleted, loading } = useReadingProgress();
  const { language, readingPlanType } = useProfile();
  const getReadingForDay = (day: number) => getSelectedReading(day, readingPlanType);
  
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1);
  const currentDayOfYear = Math.ceil((today.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const todaysDayNumber = Math.min(currentDayOfYear, 365);
  
  const todaysReading = getReadingForDay(todaysDayNumber);
  const progress = getProgress();
  const streak = getStreak();
  const isTodayCompleted = isCompleted(todaysDayNumber);

  // Find next unread day
  const getNextUnreadDay = () => {
    for (let i = 1; i <= 365; i++) {
      if (!isCompleted(i)) return i;
    }
    return 1;
  };

  const nextUnreadDay = getNextUnreadDay();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-xl font-bold">Bible Reading Plan</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => navigate('/settings')}>
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={signOut}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <Tabs defaultValue="reading" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="reading" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              {language === 'en' ? 'Reading Plan' : 'Plano de Leitura'}
            </TabsTrigger>
            <TabsTrigger value="studies" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              {language === 'en' ? 'Additional Studies' : 'Estudos Adicionais'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reading" className="space-y-6">
            {/* Today's Reading Card */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="h-5 w-5" />
                  {language === 'en' ? "Today's Reading" : 'Leitura de Hoje'} - {language === 'en' ? 'Day' : 'Dia'} {todaysDayNumber}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-2xl font-semibold">
                  {todaysReading?.reference[language] || (language === 'en' ? 'No reading for today' : 'Sem leitura para hoje')}
                </div>
                {isTodayCompleted ? (
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                    <span className="text-lg">✓</span>
                    <span>{language === 'en' ? 'Completed' : 'Concluído'}</span>
                  </div>
                ) : null}
                <div className="flex gap-3">
                  <Button onClick={() => navigate(`/read/${todaysDayNumber}`)} className="flex-1">
                    {isTodayCompleted 
                      ? (language === 'en' ? 'Read Again' : 'Ler Novamente') 
                      : (language === 'en' ? 'Start Reading' : 'Iniciar Leitura')}
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/calendar')}>
                    {language === 'en' ? 'View Calendar' : 'Ver Calendário'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Progress Card */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-primary" />
                      <span className="font-medium">{language === 'en' ? 'Progress' : 'Progresso'}</span>
                    </div>
                    <span className="text-2xl font-bold">{progress.percentage}%</span>
                  </div>
                  <Progress value={progress.percentage} className="h-2" />
                  <p className="text-sm text-muted-foreground mt-2">
                    {progress.completed} {language === 'en' ? 'of' : 'de'} {progress.total} {language === 'en' ? 'days completed' : 'dias concluídos'}
                  </p>
                </CardContent>
              </Card>

              {/* Streak Card */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Flame className="h-5 w-5 text-orange-500" />
                    <span className="font-medium">{language === 'en' ? 'Current Streak' : 'Sequência Atual'}</span>
                  </div>
                  <div className="text-3xl font-bold">{streak}</div>
                  <p className="text-sm text-muted-foreground">
                    {streak === 1 
                      ? (language === 'en' ? 'day' : 'dia') 
                      : (language === 'en' ? 'days' : 'dias')} {language === 'en' ? 'in a row' : 'consecutivos'}
                  </p>
                </CardContent>
              </Card>

              {/* Continue Reading Card */}
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/read/${nextUnreadDay}`)}>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <span className="font-medium">{language === 'en' ? 'Continue Reading' : 'Continuar Leitura'}</span>
                  </div>
                  <div className="text-lg font-semibold">
                    {language === 'en' ? 'Day' : 'Dia'} {nextUnreadDay}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getReadingForDay(nextUnreadDay)?.reference[language]}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col gap-2"
                onClick={() => navigate('/calendar')}
              >
                <Calendar className="h-6 w-6" />
                <span>{language === 'en' ? 'Full Calendar' : 'Calendário Completo'}</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-auto py-4 flex flex-col gap-2"
                onClick={() => navigate('/stats')}
              >
                <Target className="h-6 w-6" />
                <span>{language === 'en' ? 'View Stats' : 'Ver Estatísticas'}</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="studies">
            <AdditionalStudies />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;
