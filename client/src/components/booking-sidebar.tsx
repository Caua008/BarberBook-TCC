import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CalendarCheck, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import type { Service, InsertAppointment } from "@shared/schema";

interface BookingSidebarProps {
  selectedDate: Date | undefined;
  selectedTime: string;
  selectedServiceId: string;
  onServiceSelect: (serviceId: string) => void;
  onBookingSuccess: (booking: any) => void;
}

export default function BookingSidebar({
  selectedDate,
  selectedTime,
  selectedServiceId,
  onServiceSelect,
  onBookingSuccess,
}: BookingSidebarProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const { toast } = useToast();

  const { data: services, isLoading: servicesLoading } = useQuery<Service[]>({
    queryKey: ['/api/services'],
  });

  const bookingMutation = useMutation({
    mutationFn: async (appointmentData: InsertAppointment) => {
      const response = await apiRequest('POST', '/api/appointments', appointmentData);
      return response.json();
    },
    onSuccess: (booking) => {
      toast({
        title: "Booking Confirmed!",
        description: "Your appointment has been successfully booked.",
      });
      
      // Invalidate available slots cache
      if (selectedDate) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/available-slots', format(selectedDate, 'yyyy-MM-dd')] 
        });
      }
      
      // Reset form
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setSpecialRequests("");
      
      onBookingSuccess(booking);
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const selectedService = services?.find(service => service.id === selectedServiceId);

  const handleBooking = () => {
    if (!selectedDate || !selectedTime || !selectedServiceId || !customerName.trim() || !customerPhone.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields and select a date, time, and service.",
        variant: "destructive",
      });
      return;
    }

    const appointmentData: InsertAppointment = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || undefined,
      serviceId: selectedServiceId,
      date: format(selectedDate, 'yyyy-MM-dd'),
      time: selectedTime,
      specialRequests: specialRequests.trim() || undefined,
    };

    bookingMutation.mutate(appointmentData);
  };

  const formatTimeDisplay = (time: string): string => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <div className="space-y-6">
      {/* Booking Summary */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-barbershop-gray mb-4">Booking Summary</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-barbershop-gray-light">Date</span>
            <span className="font-medium text-barbershop-gray" data-testid="text-selected-date-summary">
              {selectedDate ? format(selectedDate, 'MMM d, yyyy') : 'Not selected'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-barbershop-gray-light">Time</span>
            <span className="font-medium text-barbershop-gray" data-testid="text-selected-time-summary">
              {selectedTime ? formatTimeDisplay(selectedTime) : 'Not selected'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-barbershop-gray-light">Service</span>
            <span className="font-medium text-barbershop-gray" data-testid="text-selected-service-summary">
              {selectedService ? selectedService.name : 'Not selected'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-barbershop-gray-light">Duration</span>
            <span className="font-medium text-barbershop-gray">
              {selectedService ? `${selectedService.duration} mins` : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* Service Selection */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-barbershop-gray mb-4">Select Service</h3>
        
        {servicesLoading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        ) : (
          <RadioGroup value={selectedServiceId} onValueChange={onServiceSelect}>
            <div className="space-y-3">
              {services?.map((service) => (
                <div key={service.id} className="flex items-center space-x-2">
                  <RadioGroupItem 
                    value={service.id} 
                    id={service.id}
                    data-testid={`radio-service-${service.name.toLowerCase().replace(/\s+/g, '-')}`}
                  />
                  <Label 
                    htmlFor={service.id} 
                    className="flex-1 cursor-pointer p-3 border-2 border-gray-200 rounded-lg hover:border-barbershop-blue transition-colors"
                  >
                    <div className="font-medium text-barbershop-gray">{service.name}</div>
                    <div className="text-sm text-barbershop-gray-light">{service.description}</div>
                    <div className="text-sm font-medium text-barbershop-blue">
                      ${(service.price / 100).toFixed(2)} • {service.duration} mins
                    </div>
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        )}
      </div>

      {/* Customer Information Form */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-barbershop-gray mb-4">Your Information</h3>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="customerName" className="text-sm font-medium text-barbershop-gray">
              Full Name *
            </Label>
            <Input
              id="customerName"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your full name"
              className="mt-2"
              data-testid="input-customer-name"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="customerPhone" className="text-sm font-medium text-barbershop-gray">
              Phone Number *
            </Label>
            <Input
              id="customerPhone"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="(555) 123-4567"
              className="mt-2"
              data-testid="input-customer-phone"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="customerEmail" className="text-sm font-medium text-barbershop-gray">
              Email (Optional)
            </Label>
            <Input
              id="customerEmail"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="your@email.com"
              className="mt-2"
              data-testid="input-customer-email"
            />
          </div>
          
          <div>
            <Label htmlFor="specialRequests" className="text-sm font-medium text-barbershop-gray">
              Special Requests
            </Label>
            <Textarea
              id="specialRequests"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Any special requests or notes..."
              rows={3}
              className="mt-2"
              data-testid="textarea-special-requests"
            />
          </div>
        </div>
      </div>

      {/* Booking Action */}
      <Button
        onClick={handleBooking}
        disabled={bookingMutation.isPending || !selectedDate || !selectedTime || !selectedServiceId || !customerName.trim() || !customerPhone.trim()}
        className="w-full bg-barbershop-blue text-white py-4 text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
        data-testid="button-confirm-booking"
      >
        {bookingMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <CalendarCheck className="mr-2 h-4 w-4" />
            Confirm Booking - {selectedService ? `$${(selectedService.price / 100).toFixed(2)}` : '$0.00'}
          </>
        )}
      </Button>

      <p className="text-sm text-barbershop-gray-light text-center">
        You'll receive a confirmation via SMS and email
      </p>
    </div>
  );
}
