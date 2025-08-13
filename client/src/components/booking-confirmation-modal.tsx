import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Calendar, CalendarPlus } from "lucide-react";
import { format } from "date-fns";
import type { Appointment, Service } from "@shared/schema";

interface BookingConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: any;
}

export default function BookingConfirmationModal({ 
  isOpen, 
  onClose, 
  booking 
}: BookingConfirmationModalProps) {
  if (!booking) return null;

  const formatTimeDisplay = (time: string): string => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString + 'T00:00:00');
    return format(date, 'MMMM d, yyyy');
  };

  const handleAddToCalendar = () => {
    // Create a calendar event URL (Google Calendar)
    const startDate = new Date(`${booking.date}T${booking.time}:00`);
    const endDate = new Date(startDate.getTime() + (60 * 60 * 1000)); // 1 hour duration
    
    const title = encodeURIComponent(`Barbershop Appointment - Elite Cuts`);
    const details = encodeURIComponent(`Barbershop appointment at Elite Cuts\nService: ${booking.serviceName || 'Selected Service'}\nCustomer: ${booking.customerName}`);
    const location = encodeURIComponent('Elite Cuts Barbershop');
    
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z/${endDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z&details=${details}&location=${location}`;
    
    window.open(googleCalendarUrl, '_blank');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="modal-booking-confirmation">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-barbershop-success rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-white text-2xl w-8 h-8" />
          </div>
          
          <h3 className="text-2xl font-bold text-barbershop-gray mb-2" data-testid="text-confirmation-title">
            Booking Confirmed!
          </h3>
          <p className="text-barbershop-gray-light mb-6">
            Your appointment has been successfully booked.
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <div className="space-y-2">
              <div className="flex justify-between" data-testid="confirmation-date">
                <span className="font-medium">Date:</span>
                <span>{formatDate(booking.date)}</span>
              </div>
              <div className="flex justify-between" data-testid="confirmation-time">
                <span className="font-medium">Time:</span>
                <span>{formatTimeDisplay(booking.time)}</span>
              </div>
              <div className="flex justify-between" data-testid="confirmation-service">
                <span className="font-medium">Service:</span>
                <span>{booking.serviceName || 'Selected Service'}</span>
              </div>
              <div className="flex justify-between" data-testid="confirmation-customer">
                <span className="font-medium">Customer:</span>
                <span>{booking.customerName}</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <Button
              onClick={handleAddToCalendar}
              className="w-full bg-barbershop-blue text-white hover:bg-blue-700 transition-colors"
              data-testid="button-add-to-calendar"
            >
              <CalendarPlus className="mr-2 h-4 w-4" />
              Add to Calendar
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              className="w-full border-gray-300 text-barbershop-gray hover:bg-gray-50 transition-colors"
              data-testid="button-close-modal"
            >
              Done
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
