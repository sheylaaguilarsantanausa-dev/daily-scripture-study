import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useProfile } from '@/hooks/useProfile';
import { getSelectedReading } from '@/data/selectedReadingPlan';
import { ArrowLeft, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const Calendar = () => {
  const navigate = useNavigate();
  const { isCompleted } = useReadingProgress();
  const { language, readingPlanType } = useProfile();

  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1);
  const currentDayOfYear = Math.ceil((today.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
  const todaysDayNumber = Math.min(currentDayOfYear, 365);

  // Group days by month (approximately)
  const months = [
    { name: 'January', days: 31, start: 1 },
    { name: 'February', days: 28, start: 32 },
    { name: 'March', days: 31, start: 60 },
    { name: 'April', days: 30, start: 91 },
    { name: 'May', days: 31, start: 121 },
    { name: 'June', days: 30, start: 152 },
    { name: 'July', days: 31, start: 182 },
    { name: 'August', days: 31, start: 213 },
    { name: 'September', days: 30, start: 244 },
    { name: 'October', days: 31, start: 274 },
    { name: 'November', days: 30, start: 305 },
    { name: 'December', days: 31, start: 335 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Reading Calendar</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {months.map((month) => (
            <div key={month.name} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-4">
              <h2 className="font-semibold text-lg mb-3">{month.name}</h2>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: month.days }, (_, i) => {
                  const dayNumber = month.start + i;
                  if (dayNumber > 365) return null;
                  
                   const reading = getSelectedReading(dayNumber, readingPlanType);
                  const completed = isCompleted(dayNumber);
                  const isToday = dayNumber === todaysDayNumber;

                  return (
                    <button
                      key={dayNumber}
                      onClick={() => navigate(`/read/${dayNumber}`)}
                      className={cn(
                        "w-8 h-8 text-xs rounded-md flex items-center justify-center transition-colors relative",
                        completed && "bg-green-500 text-white",
                        !completed && "bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600",
                        isToday && !completed && "ring-2 ring-primary ring-offset-1"
                      )}
                      title={reading?.reference[language]}
                    >
                      {completed ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <span>{i + 1}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center text-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-green-500 flex items-center justify-center">
              <Check className="h-3 w-3 text-white" />
            </div>
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-700 ring-2 ring-primary ring-offset-1"></div>
            <span>Today</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-700"></div>
            <span>Not completed</span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Calendar;
