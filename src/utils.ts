import { Appointment } from './types';

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function formatTime(timeStr: string): string {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  return `${displayHours}:${displayMinutes} ${period}`;
}

export function generateTimeSlots(
  startStr: string,
  endStr: string,
  durationMin: number
): string[] {
  const slots: string[] = [];
  const [startHour, startMin] = startStr.split(':').map(Number);
  const [endHour, endMin] = endStr.split(':').map(Number);

  let currentMinutes = startHour * 60 + startMin;
  const limitMinutes = endHour * 60 + endMin;

  while (currentMinutes + durationMin <= limitMinutes) {
    const hrs = Math.floor(currentMinutes / 60);
    const mins = currentMinutes % 60;
    const timeStr = `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    slots.push(timeStr);
    currentMinutes += durationMin; // Step by service duration
    
    // Quick safeguard to prevent infinite loops if misconfigured
    if (durationMin <= 0) break;
  }

  return slots;
}

export function compileTemplate(
  templateStr: string,
  variables: {
    client_name: string;
    provider_name: string;
    business_name: string;
    service_name: string;
    date: string;
    time: string;
    payment_status: string;
  }
): string {
  let result = templateStr;
  result = result.replace(/\{\{client_name\}\}/g, variables.client_name);
  result = result.replace(/\{\{provider_name\}\}/g, variables.provider_name);
  result = result.replace(/\{\{business_name\}\}/g, variables.business_name);
  result = result.replace(/\{\{service_name\}\}/g, variables.service_name);
  result = result.replace(/\{\{date\}\}/g, variables.date);
  result = result.replace(/\{\{time\}\}/g, variables.time);
  result = result.replace(/\{\{payment_status\}\}/g, variables.payment_status);
  return result;
}

export function triggerIcsDownload(
  appointment: Appointment,
  serviceName: string,
  providerName: string,
  businessName: string
) {
  const [year, month, day] = appointment.dateStr.split('-').map(Number);
  const [hour, minute] = appointment.timeSlot.split(':').map(Number);
  
  // Construct start/end dates
  const startDate = new Date(year, month - 1, day, hour, minute);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // Default to 1 hr

  const formatIcsDate = (d: Date) => {
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SaaS Appointment Scheduler//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:appt-${appointment.id}@saas-scheduler.com`,
    `DTSTART:${formatIcsDate(startDate)}`,
    `DTEND:${formatIcsDate(endDate)}`,
    `SUMMARY:${serviceName} - ${businessName}`,
    `DESCRIPTION:Appointment with ${providerName}.\\n\\nNotes: ${appointment.notes || 'None'}\\n\\nPaid: ${appointment.paid ? 'Yes ($' + appointment.pricePaid + ')' : 'No'}`,
    `LOCATION:${businessName}`,
    `STATUS:CONFIRMED`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `booking-${appointment.id}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€',
  AED: 'د.إ',
  CAD: '$',
  AUD: '$',
  SGD: '$',
  ZAR: 'R',
  NGN: '₦',
  INR: '₹'
};

export function formatPrice(amount: number, currency: string = 'GBP'): string {
  const sym = CURRENCY_SYMBOLS[currency] || '£';
  if (currency === 'AED') {
    return `${amount.toFixed(2)} ${sym}`;
  }
  return `${sym}${amount.toFixed(2)}`;
}
