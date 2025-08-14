import { type Service, type InsertService, type Appointment, type InsertAppointment } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Services
  getServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  
  // Appointments
  getAppointments(): Promise<Appointment[]>;
  getAppointmentsByDate(date: string): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  isTimeSlotAvailable(date: string, time: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private services: Map<string, Service>;
  private appointments: Map<string, Appointment>;

  constructor() {
    this.services = new Map();
    this.appointments = new Map();
    
    // Initialize with default services
    this.initializeDefaultServices();
  }

  private async initializeDefaultServices() {
    const defaultServices: InsertService[] = [
      {
        name: "Corte Clássico",
        description: "Corte tradicional com finalização",
        price: 2500, // R$ 25,00
        duration: 30,
      },
      {
        name: "Corte Completo + Barba",
        description: "Corte, barba com toalha quente e aparar",
        price: 4500, // R$ 45,00
        duration: 60,
      },
      {
        name: "Aparar Barba",
        description: "Cuidado profissional da barba",
        price: 1500, // R$ 15,00
        duration: 20,
      },
    ];

    for (const service of defaultServices) {
      await this.createService(service);
    }
  }

  // Services
  async getServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = { ...insertService, id };
    this.services.set(id, service);
    return service;
  }

  // Appointments
  async getAppointments(): Promise<Appointment[]> {
    return Array.from(this.appointments.values());
  }

  async getAppointmentsByDate(date: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values()).filter(
      (appointment) => appointment.date === date
    );
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    return this.appointments.get(id);
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = randomUUID();
    const appointment: Appointment = {
      ...insertAppointment,
      id,
      customerEmail: insertAppointment.customerEmail || null,
      specialRequests: insertAppointment.specialRequests || null,
      createdAt: new Date(),
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async isTimeSlotAvailable(date: string, time: string): Promise<boolean> {
    const existingAppointments = await this.getAppointmentsByDate(date);
    return !existingAppointments.some(appointment => appointment.time === time);
  }
}

export const storage = new MemStorage();
