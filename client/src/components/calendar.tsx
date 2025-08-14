import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isBefore, startOfToday } from "date-fns";
import { ptBR } from "date-fns/locale";

interface CalendarProps {
  selectedDate: Date | undefined;
  onDateSelect: (date: Date) => void;
}

export default function Calendar({ selectedDate, onDateSelect }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = startOfToday();

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get first day of week for padding
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - monthStart.getDay());
  
  // Generate calendar grid (6 weeks)
  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: new Date(startDate.getTime() + 41 * 24 * 60 * 60 * 1000)
  });

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const handleDateClick = (date: Date) => {
    if (!isBefore(date, today) && isSameMonth(date, currentMonth)) {
      onDateSelect(date);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-semibold text-barbershop-gray">Selecionar Data</h3>
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={previousMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            data-testid="button-prev-month"
          >
            <ChevronLeft className="text-barbershop-gray" />
          </Button>
          <span className="text-lg font-medium text-barbershop-gray min-w-[140px] text-center" data-testid="text-current-month">
            {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={nextMonth}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            data-testid="button-next-month"
          >
            <ChevronRight className="text-barbershop-gray" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {/* Day Headers */}
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
          <div key={day} className="text-center py-3 text-sm font-medium text-barbershop-gray-light">
            {day}
          </div>
        ))}

        {/* Calendar Days */}
        {calendarDays.map((date) => {
          const isCurrentMonth = isSameMonth(date, currentMonth);
          const isSelected = selectedDate && format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
          const isPast = isBefore(date, today);
          const isTodayDate = isToday(date);
          
          return (
            <button
              key={format(date, 'yyyy-MM-dd')}
              onClick={() => handleDateClick(date)}
              disabled={isPast || !isCurrentMonth}
              className={`
                h-12 rounded-lg text-sm font-medium transition-colors
                ${!isCurrentMonth 
                  ? 'text-gray-300 cursor-not-allowed' 
                  : isPast 
                    ? 'text-gray-400 cursor-not-allowed'
                    : isSelected
                      ? 'bg-barbershop-blue text-white'
                      : isTodayDate
                        ? 'bg-barbershop-blue-light text-white'
                        : 'text-barbershop-gray hover:bg-barbershop-blue hover:text-white'
                }
              `}
              data-testid={`calendar-day-${format(date, 'yyyy-MM-dd')}`}
            >
              {format(date, 'd')}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="text-sm text-barbershop-gray-light text-center" data-testid="text-selected-date">
          Selecionado: {format(selectedDate, 'd \'de\' MMMM \'de\' yyyy', { locale: ptBR })}
        </div>
      )}
    </div>
  );
}