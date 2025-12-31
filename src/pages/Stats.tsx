import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { ArrowLeft, BookOpen, Calendar, Flame, Target, Trophy } from 'lucide-react';

const Stats = () => {
  const navigate = useNavigate();
  const { getProgress, getStreak, completedDays } = useReadingProgress();

  const progress = getProgress();
  const streak = getStreak();
  const daysRemaining = 365 - progress.completed;

  // Calculate when they'll finish at current pace
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1);
  const daysPassed = Math.ceil((today.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const averageDaysPerReading = daysPassed > 0 ? daysPassed / progress.completed : 0;
  const estimatedDaysToFinish = averageDaysPerReading > 0 ? Math.ceil(daysRemaining * averageDaysPerReading) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Your Statistics</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Overall Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Overall Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-5xl font-bold text-primary">{progress.percentage}%</div>
              <p className="text-muted-foreground mt-1">of the Bible completed</p>
            </div>
            <Progress value={progress.percentage} className="h-4" />
            <div className="flex justify-between text-sm">
              <span>{progress.completed} days completed</span>
              <span>{daysRemaining} days remaining</span>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <Flame className="h-8 w-8 text-orange-500 mx-auto mb-2" />
              <div className="text-3xl font-bold">{streak}</div>
              <p className="text-sm text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-3xl font-bold">{progress.completed}</div>
              <p className="text-sm text-muted-foreground">Days Read</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <Calendar className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <div className="text-3xl font-bold">{daysRemaining}</div>
              <p className="text-sm text-muted-foreground">Days Left</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
              <div className="text-3xl font-bold">
                {progress.completed >= 365 ? '🎉' : `${Math.floor(progress.completed / 30)}`}
              </div>
              <p className="text-sm text-muted-foreground">Months Complete</p>
            </CardContent>
          </Card>
        </div>

        {/* Milestones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[7, 30, 90, 180, 365].map((milestone) => {
                const achieved = progress.completed >= milestone;
                return (
                  <div 
                    key={milestone}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      achieved ? 'bg-green-100 dark:bg-green-900/30' : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{achieved ? '✅' : '⭕'}</span>
                      <div>
                        <p className="font-medium">{milestone} Days</p>
                        <p className="text-sm text-muted-foreground">
                          {milestone === 7 && 'First week'}
                          {milestone === 30 && 'First month'}
                          {milestone === 90 && 'Three months'}
                          {milestone === 180 && 'Half way!'}
                          {milestone === 365 && 'Full Bible!'}
                        </p>
                      </div>
                    </div>
                    {achieved && <span className="text-green-600 font-medium">Achieved!</span>}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Stats;
