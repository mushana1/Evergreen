export type IndustryType = 'salon' | 'coach' | 'nurse' | 'tutor' | 'consultant';

export interface BusinessConfig {
  id: IndustryType;
  name: string;
  tagline: string;
  themeColor: string; // Tailwind class background prefix or color token
  accentColor: string; // Accent color token
  services: Service[];
  staff: Staff[];
  currency?: string;
}

export interface Service {
  id: string;
  name: string;
  durationMin: number;
  price: number;
  description: string;
  icon: string;
}

export interface Staff {
  id: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  availableDays: number[]; // 0 for Sunday, 1-5 for weekday, etc.
  workHours: { start: string; end: string }; // e.g. "09:00", "17:00"
}

export interface Appointment {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceId: string;
  staffId: string;
  dateStr: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  status: 'upcoming' | 'completed' | 'cancelled';
  notes?: string;
  paid: boolean;
  pricePaid: number;
  paymentMethod?: string;
  transactionId?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  appointmentId: string;
  clientName: string;
  serviceName: string;
  amount: number;
  status: 'succeeded' | 'refunded';
  date: string;
  cardBrand: 'visa' | 'mastercard' | 'amex';
  cardLast4: string;
}

export interface ReminderConfig {
  channel: 'email' | 'sms';
  timing: 'instant' | '24h_before' | '1h_before';
  template: string;
  subject?: string;
}

export interface ReminderLog {
  id: string;
  appointmentId: string;
  clientName: string;
  clientContact: string; // Email or Phone
  channel: 'email' | 'sms';
  timing: 'instant' | '24h_before' | '1h_before';
  status: 'queued' | 'sent' | 'pending';
  sentAt?: string;
  content: string;
}
