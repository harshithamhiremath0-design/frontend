export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Cancelled"
  | "Completed";

export interface Appointment {
  id: string;
  date: string;
  timeSlot: string;
  title?: string;
  notes?: string;
  status: AppointmentStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  message: string;
  token?: string;
  user: User;
}

export interface AppointmentResponse {
  message: string;
  appointment: Appointment;
}

export interface AppointmentListResponse {
  appointments: Appointment[];
}

export interface AvailableSlotsResponse {
  date: string;
  availableSlots: string[];
}
