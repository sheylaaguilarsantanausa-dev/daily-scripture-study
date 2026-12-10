import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { useProfile } from '@/hooks/useProfile';
import { getSelectedReading, getCalendarMonth } from '@/data/selectedReadingPlan';
import { ArrowLeft, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const Calendar = () => {
  const navigate = useNavigate();
  const { isCompleted } = useReadingProgress();
  const { language, readingPlanType } = useProfile();
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const year = today.getFullYear();
  const locale = language === 'pt' ? 'pt-BR' : 'en-US';
  const monthData = getCalendarMonth(year, month);
  const weekdays = language === 'pt' ? ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-10">
        <div className="max-w-2xl mx-auto p-4 flex items-center gap-3">
          <Button variant="ghost" size="icon" aria-label={language === 'pt' ? 'Voltar' : 'Back'} onClick={() => navigate('/')}><ArrowLeft className="h-5 w-5" /></Button>
          <h1 className="text-xl font-bold">{language === 'pt' ? 'Calendário de Leitura' : 'Reading Calendar'}</h1>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" size="icon" disabled={month === 0} aria-label={language === 'pt' ? 'Mês anterior' : 'Previous month'} onClick={() => setMonth(month - 1)}><ChevronLeft className="h-5 w-5" /></Button>
          <h2 className="text-lg font-semibold capitalize">{new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</h2>
          <Button variant="outline" size="icon" disabled={month === 11} aria-label={language === 'pt' ? 'Próximo mês' : 'Next month'} onClick={() => setMonth(month + 1)}><ChevronRight className="h-5 w-5" /></Button>
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {weekdays.map(day => <div key={day} className="text-center text-xs text-muted-foreground py-2">{day}</div>)}
          {Array.from({ length: monthData.offset }, (_, i) => <div key={`empty-${i}`} />)}
          {Array.from({ length: monthData.days }, (_, i) => {
            const dayNumber = monthData.start + i;
            if (dayNumber > 365) return <div key={dayNumber} />;
            const reading = getSelectedReading(dayNumber, readingPlanType);
            const completed = isCompleted(dayNumber);
            const isToday = month === today.getMonth() && i + 1 === today.getDate();
            return <Button key={dayNumber} variant={completed ? 'default' : 'outline'} onClick={() => navigate(`/read/${dayNumber}`)} title={reading?.reference[language]} aria-label={`${i + 1}, ${language === 'pt' ? 'Dia' : 'Day'} ${dayNumber}${completed ? (language === 'pt' ? ', concluído' : ', completed') : ''}`} className={cn('relative w-full h-auto aspect-square p-0', isToday && 'ring-2 ring-ring ring-offset-2')}>
              <span>{i + 1}</span>{completed && <Check className="absolute bottom-1 right-1 h-3 w-3" />}
            </Button>;
          })}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm text-muted-foreground"><span className="flex gap-1 items-center"><Check className="h-4 w-4" />{language === 'pt' ? 'Concluído' : 'Completed'}</span><span>{language === 'pt' ? 'Hoje: dia com contorno' : 'Today: outlined date'}</span></div>
      </main>
    </div>
  );
};
export default Calendar;
