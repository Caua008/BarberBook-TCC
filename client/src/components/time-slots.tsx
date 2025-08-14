import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface TimeSlot {
  time: string;
  display: string;
}

interface TimeSlotsProps {
  selectedDate: string;
  selectedTime: string;
  onTimeSelect: (time: string) => void;
}

export default function TimeSlots({ selectedDate, selectedTime, onTimeSelect }: TimeSlotsProps) {
  const { data: availableSlots, isLoading } = useQuery<TimeSlot[]>({
    queryKey: ['/api/available-slots', selectedDate],
    enabled: !!selectedDate,
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-barbershop-blue" />
          <span className="ml-2 text-barbershop-gray">Carregando horários disponíveis...</span>
        </div>
      </div>
    );
  }

  if (!availableSlots || availableSlots.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-2xl font-semibold text-barbershop-gray mb-6">Horários Disponíveis</h3>
        <div className="text-center py-8 text-barbershop-gray-light">
          Não há horários disponíveis para esta data. Por favor, selecione outra data.
        </div>
      </div>
    );
  }

  // Group slots by time period
  const morningSlots = availableSlots.filter(slot => {
    const hour = parseInt(slot.time.split(':')[0]);
    return hour < 12;
  });

  const afternoonSlots = availableSlots.filter(slot => {
    const hour = parseInt(slot.time.split(':')[0]);
    return hour >= 12 && hour < 16;
  });

  const eveningSlots = availableSlots.filter(slot => {
    const hour = parseInt(slot.time.split(':')[0]);
    return hour >= 16;
  });

  const TimeSlotGroup = ({ title, slots }: { title: string; slots: TimeSlot[] }) => {
    if (slots.length === 0) return null;

    return (
      <div className="mb-6">
        <h4 className="text-lg font-medium text-barbershop-gray mb-3">{title}</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {slots.map((slot) => (
            <Button
              key={slot.time}
              variant="outline"
              onClick={() => onTimeSelect(slot.time)}
              className={`
                border-2 rounded-lg p-3 text-center transition-all
                ${selectedTime === slot.time
                  ? 'border-barbershop-blue bg-barbershop-blue text-white'
                  : 'border-gray-200 hover:border-barbershop-blue hover:bg-barbershop-blue hover:text-white'
                }
              `}
              data-testid={`time-slot-${slot.time}`}
            >
              <div className="font-medium">{slot.display}</div>
            </Button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-2xl font-semibold text-barbershop-gray mb-6">Horários Disponíveis</h3>
      
      <TimeSlotGroup title="Manhã" slots={morningSlots} />
      <TimeSlotGroup title="Tarde" slots={afternoonSlots} />
      <TimeSlotGroup title="Noite" slots={eveningSlots} />
    </div>
  );
}