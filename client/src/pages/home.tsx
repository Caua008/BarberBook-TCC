import Header from "@/components/header";
import Calendar from "@/components/calendar";
import TimeSlots from "@/components/time-slots";
import BookingSidebar from "@/components/booking-sidebar";
import BookingConfirmationModal from "@/components/booking-confirmation-modal";
import { useState } from "react";
import { format } from "date-fns";

export default function Home() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);

  const handleBookingSuccess = (booking: any) => {
    setConfirmedBooking(booking);
    setShowConfirmation(true);
    // Reset form
    setSelectedTime("");
    setSelectedServiceId("");
  };

  return (
    <div className="font-inter bg-gray-50 min-h-screen">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-barbershop-gray mb-4">Agende Seu Corte Perfeito</h2>
          <p className="text-xl text-barbershop-gray-light max-w-2xl mx-auto">
            Selecione sua data e horário preferidos para agendar com nossos barbeiros profissionais
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar and Time Slots */}
          <div className="lg:col-span-2 space-y-6">
            <Calendar 
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
            />
            
            {selectedDate && (
              <TimeSlots
                selectedDate={format(selectedDate, 'yyyy-MM-dd')}
                selectedTime={selectedTime}
                onTimeSelect={setSelectedTime}
              />
            )}
          </div>
          
          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <BookingSidebar
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              selectedServiceId={selectedServiceId}
              onServiceSelect={setSelectedServiceId}
              onBookingSuccess={handleBookingSuccess}
            />
          </div>
        </div>
      </main>

      <BookingConfirmationModal
        isOpen={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        booking={confirmedBooking}
      />
    </div>
  );
}
