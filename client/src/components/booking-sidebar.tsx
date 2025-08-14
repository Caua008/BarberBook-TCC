import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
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
        title: "Agendamento Confirmado!",
        description: "Seu horário foi agendado com sucesso.",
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
        title: "Falha no Agendamento",
        description: error.message || "Algo deu errado. Tente novamente.",
        variant: "destructive",
      });
    },
  });

  const selectedService = services?.find(service => service.id === selectedServiceId);

  const handleBooking = () => {
    if (!selectedDate || !selectedTime || !selectedServiceId || !customerName.trim() || !customerPhone.trim()) {
      toast({
        title: "Informações Obrigatórias",
        description: "Preencha todos os campos obrigatórios e selecione data, horário e serviço.",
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
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Booking Summary */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-barbershop-gray mb-4">Resumo do Agendamento</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-barbershop-gray-light">Data</span>
            <span className="font-medium text-barbershop-gray" data-testid="text-selected-date-summary">
              {selectedDate ? format(selectedDate, 'd \'de\' MMM \'de\' yyyy', { locale: ptBR }) : 'Não selecionado'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-barbershop-gray-light">Horário</span>
            <span className="font-medium text-barbershop-gray" data-testid="text-selected-time-summary">
              {selectedTime ? formatTimeDisplay(selectedTime) : 'Não selecionado'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-barbershop-gray-light">Serviço</span>
            <span className="font-medium text-barbershop-gray" data-testid="text-selected-service-summary">
              {selectedService ? selectedService.name : 'Não selecionado'}
            </span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-barbershop-gray-light">Duração</span>
            <span className="font-medium text-barbershop-gray">
              {selectedService ? `${selectedService.duration} min` : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* Service Selection */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-barbershop-gray mb-4">Selecionar Serviço</h3>
        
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
        <h3 className="text-xl font-semibold text-barbershop-gray mb-4">Suas Informações</h3>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="customerName" className="text-sm font-medium text-barbershop-gray">
              Nome Completo *
            </Label>
            <Input
              id="customerName"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Digite seu nome completo"
              className="mt-2"
              data-testid="input-customer-name"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="customerPhone" className="text-sm font-medium text-barbershop-gray">
              Telefone *
            </Label>
            <Input
              id="customerPhone"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="(11) 99999-9999"
              className="mt-2"
              data-testid="input-customer-phone"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="customerEmail" className="text-sm font-medium text-barbershop-gray">
              Email (Opcional)
            </Label>
            <Input
              id="customerEmail"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="seu@email.com"
              className="mt-2"
              data-testid="input-customer-email"
            />
          </div>
          
          <div>
            <Label htmlFor="specialRequests" className="text-sm font-medium text-barbershop-gray">
              Observações Especiais
            </Label>
            <Textarea
              id="specialRequests"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Alguma observação ou pedido especial..."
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
            Processando...
          </>
        ) : (
          <>
            <CalendarCheck className="mr-2 h-4 w-4" />
            Confirmar Agendamento - {selectedService ? `R$ ${(selectedService.price / 100).toFixed(2).replace('.', ',')}` : 'R$ 0,00'}
          </>
        )}
      </Button>

      <p className="text-sm text-barbershop-gray-light text-center">
        Você receberá uma confirmação por SMS e email
      </p>
    </div>
  );
}