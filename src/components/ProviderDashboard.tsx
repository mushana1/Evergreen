import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Sliders, 
  RefreshCw, 
  ChevronLeft, 
  ChevronRight,
  Plus,
  Trash2,
  Send,
  MessageSquare,
  Bell,
  Settings,
  Eye,
  Activity,
  Award,
  Users
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { BusinessConfig, Appointment, Payment, ReminderLog, Service } from '../types';
import { formatDate, formatTime, generateTimeSlots, compileTemplate } from '../utils';

interface ProviderDashboardProps {
  business: BusinessConfig;
  appointments: Appointment[];
  payments: Payment[];
  reminderLogs: ReminderLog[];
  onUpdateAppointment: (id: string, updated: Partial<Appointment>) => void;
  onDeleteAppointment: (id: string) => void;
  onUpdatePayment: (id: string, updated: Partial<Payment>) => void;
  onAddReminderLog: (log: ReminderLog) => void;
  reminderTemplates: any[];
  onUpdateTemplate: (id: string, updatedBody: string, updatedSubject?: string) => void;
  onResetDatabase: () => void;
}

export default function ProviderDashboard({
  business,
  appointments,
  payments,
  reminderLogs,
  onUpdateAppointment,
  onDeleteAppointment,
  onUpdatePayment,
  onAddReminderLog,
  reminderTemplates,
  onUpdateTemplate,
  onResetDatabase
}: ProviderDashboardProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'payments' | 'reminders'>('overview');

  // Search/Filters states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Focused entity
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  
  // Rescheduling state helpers
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [newRescheduleDate, setNewRescheduleDate] = useState('');
  const [newRescheduleTime, setNewRescheduleTime] = useState('');

  // Calendar render navigation
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => {
    const today = new Date();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
  });

  const activeThemeColorHex = useMemo(() => {
    switch (business.id) {
      case 'salon': return 'text-violet-700 bg-violet-50 border-violet-200';
      case 'coach': return 'text-teal-700 bg-teal-50 border-teal-200';
      case 'nurse': return 'text-sky-700 bg-sky-50 border-sky-200';
      case 'tutor': return 'text-indigo-700 bg-indigo-50 border-indigo-200';
      case 'consultant': return 'text-blue-700 bg-blue-50 border-blue-200';
      default: return 'text-indigo-700 bg-indigo-50 border-indigo-200';
    }
  }, [business.id]);

  const activeThemeButtonCls = useMemo(() => {
    switch (business.id) {
      case 'salon': return 'bg-violet-600 hover:bg-violet-700 focus:ring-violet-200 text-white';
      case 'coach': return 'bg-teal-600 hover:bg-teal-700 focus:ring-teal-200 text-white';
      case 'nurse': return 'bg-sky-600 hover:bg-sky-700 focus:ring-sky-200 text-white';
      case 'tutor': return 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-200 text-white';
      case 'consultant': return 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-200 text-white';
      default: return 'bg-indigo-600 hover:bg-indigo-700 text-white';
    }
  }, [business.id]);

  const activeThemeBorderCls = useMemo(() => {
    switch (business.id) {
      case 'salon': return 'border-violet-500/25 shadow-violet-500/5';
      case 'coach': return 'border-teal-500/25 shadow-teal-500/5';
      case 'nurse': return 'border-sky-500/25 shadow-sky-500/5';
      case 'tutor': return 'border-indigo-500/25 shadow-indigo-500/5';
      case 'consultant': return 'border-blue-500/25 shadow-blue-500/5';
      default: return 'border-indigo-500/25 shadow-indigo-500/5';
    }
  }, [business.id]);

  // Calculations for overview stats
  const stats = useMemo(() => {
    const activeAppts = appointments.filter(a => a.status !== 'cancelled');
    const totalEarnings = payments
      .filter(p => p.status === 'succeeded')
      .reduce((sum, p) => sum + p.amount, 0);

    const completionRate = appointments.length > 0
      ? Math.round((appointments.filter(a => a.status === 'completed').length / appointments.length) * 100)
      : 100;

    const uniqueClientsCount = Array.from(new Set(appointments.map(a => a.clientEmail))).length;

    return {
      activeApptsCount: activeAppts.length,
      totalEarnings,
      completionRate,
      uniqueClientsCount
    };
  }, [appointments, payments]);

  // Calculations for monthly revenue trends (bookings vs refunds status over the last 6 months)
  const monthlyData = useMemo(() => {
    const baselines: { [key: string]: { month: string; name: string; completed: number; refunded: number } } = {
      '2026-01': { month: '2026-01', name: 'Jan 26', completed: 1850, refunded: 150 },
      '2026-02': { month: '2026-02', name: 'Feb 26', completed: 2100, refunded: 0 },
      '2026-03': { month: '2026-03', name: 'Mar 26', completed: 2450, refunded: 280 },
      '2026-04': { month: '2026-04', name: 'Apr 26', completed: 2900, refunded: 110 },
      '2026-05': { month: '2026-05', name: 'May 26', completed: 3200, refunded: 165 },
      '2026-06': { month: '2026-06', name: 'Jun 26', completed: 850, refunded: 0 }
    };

    payments.forEach(p => {
      if (!p.date) return;
      const yrMo = p.date.substring(0, 7); // e.g. "2026-05"
      if (baselines[yrMo]) {
        if (p.id !== 'pay-initial-1') {
          if (p.status === 'succeeded') {
            baselines[yrMo].completed += p.amount;
          } else if (p.status === 'refunded') {
            baselines[yrMo].refunded += p.amount;
          }
        }
      } else {
        const dateObj = new Date(p.date);
        const name = isNaN(dateObj.getTime()) 
          ? yrMo 
          : dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        
        baselines[yrMo] = {
          month: yrMo,
          name,
          completed: p.status === 'succeeded' ? p.amount : 0,
          refunded: p.status === 'refunded' ? p.amount : 0
        };
      }
    });

    return Object.keys(baselines)
      .sort()
      .map(key => baselines[key]);
  }, [payments]);

  // Live filtered appointments list (for calendar search or metrics tables)
  const filteredAppointments = useMemo(() => {
    return appointments.filter(appt => {
      const matchSearch = 
        appt.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appt.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appt.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = statusFilter === 'all' || appt.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [appointments, searchTerm, statusFilter]);

  // Calendar grid construction for admin visualization
  const currentMonthDateList = useMemo(() => {
    const today = new Date();
    // Generate dates representing this week
    const dates: string[] = [];
    for (let i = -3; i <= 10; i++) {
      const d = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
      const yearStr = d.getFullYear();
      const monthStr = (d.getMonth() + 1).toString().padStart(2, '0');
      const dayStr = d.getDate().toString().padStart(2, '0');
      dates.push(`${yearStr}-${monthStr}-${dayStr}`);
    }
    return dates;
  }, []);

  // Update schedule handlers
  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointment || !newRescheduleDate || !newRescheduleTime) return;

    onUpdateAppointment(selectedAppointment.id, {
      dateStr: newRescheduleDate,
      timeSlot: newRescheduleTime,
    });

    // Create a notification logs record
    const updatedService = business.services.find(s => s.id === selectedAppointment.serviceId);
    const updatedStaff = business.staff.find(st => st.id === selectedAppointment.staffId);
    
    const friendlyDate = formatDate(newRescheduleDate);
    const friendlyTime = formatTime(newRescheduleTime);

    const log: ReminderLog = {
      id: 'log-' + Math.random().toString(36).substr(2, 9),
      appointmentId: selectedAppointment.id,
      clientName: selectedAppointment.clientName,
      clientContact: selectedAppointment.clientEmail,
      channel: 'email',
      timing: 'instant',
      status: 'sent',
      sentAt: new Date().toISOString(),
      content: `Hi ${selectedAppointment.clientName}, your appointment for ${updatedService?.name || 'Session'} with ${updatedStaff?.name || 'Staff'} has been successfully rescheduled to ${friendlyDate} at ${friendlyTime}.`
    };

    onAddReminderLog(log);

    // Reset view
    setSelectedAppointment(prev => prev ? { ...prev, dateStr: newRescheduleDate, timeSlot: newRescheduleTime } : null);
    setIsRescheduling(false);
  };

  const handleCancelAppointment = (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking? This will refund any Stripe authorizations.")) return;

    onUpdateAppointment(id, { status: 'cancelled' });
    
    // Find matching payment to refund
    const matchedPay = payments.find(p => p.appointmentId === id);
    if (matchedPay) {
      onUpdatePayment(matchedPay.id, { status: 'refunded' });
    }

    // Append cancel notification audit logs
    const target = appointments.find(a => a.id === id);
    if (target) {
      const targetService = business.services.find(s => s.id === target.serviceId);
      const log: ReminderLog = {
        id: 'log-' + Math.random().toString(36).substr(2, 9),
        appointmentId: id,
        clientName: target.clientName,
        clientContact: target.clientPhone,
        channel: 'sms',
        timing: 'instant',
        status: 'sent',
        sentAt: new Date().toISOString(),
        content: `Hi ${target.clientName}, your appointment for ${targetService?.name || 'Service'} has been cancelled. A complete refund was processed to your card.`
      };
      onAddReminderLog(log);
    }

    setSelectedAppointment(null);
  };

  const handleMarkCompleted = (id: string) => {
    onUpdateAppointment(id, { status: 'completed' });
    setSelectedAppointment(prev => prev ? { ...prev, status: 'completed' } : null);
  };

  // Dispatch a manual test reminder
  const handleDispatchManualTestReminder = (templateId: string) => {
    const templateObj = reminderTemplates.find(t => t.id === templateId);
    if (!templateObj) return;

    // Use selectedAppointment or mock
    const sampleRecord = selectedAppointment || appointments[0] || {
      id: 'appt-dummy',
      clientName: 'Arthur Dent',
      clientEmail: 'dent@galaxy.org',
      clientPhone: '+1 (555) 4242-424',
      serviceId: business.services[0].id,
      staffId: business.staff[0].id,
      dateStr: '2026-06-15',
      timeSlot: '10:00',
      paid: true,
      pricePaid: business.services[0].price
    };

    const targetService = business.services.find(s => s.id === sampleRecord.serviceId) || business.services[0];
    const targetStaff = business.staff.find(st => st.id === sampleRecord.staffId) || business.staff[0];

    const compiledContent = compileTemplate(templateObj.body, {
      client_name: sampleRecord.clientName,
      provider_name: targetStaff.name,
      business_name: business.name,
      service_name: targetService.name,
      date: formatDate(sampleRecord.dateStr),
      time: formatTime(sampleRecord.timeSlot),
      payment_status: sampleRecord.paid ? 'Paid ($' + sampleRecord.pricePaid + ')' : 'Payment Pending'
    });

    const newLog: ReminderLog = {
      id: 'log-' + Math.random().toString(36).substr(2, 9),
      appointmentId: sampleRecord.id,
      clientName: sampleRecord.clientName,
      clientContact: templateObj.channel === 'email' ? sampleRecord.clientEmail : sampleRecord.clientPhone,
      channel: templateObj.channel,
      timing: templateObj.trigger,
      status: 'sent',
      sentAt: new Date().toISOString(),
      content: compiledContent
    };

    onAddReminderLog(newLog);
    alert(`Success: Manual ${templateObj.channel.toUpperCase()} dispatch triggered! Check the logs feed.`);
  };

  return (
    <div className="w-full py-4 px-4 space-y-8">
      {/* Admin Title Banner */}
      <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#0a1628]/70 backdrop-blur-md p-6 rounded-3xl border ${activeThemeBorderCls} shadow-md`}>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-neutral-900 border border-white/10 text-white rounded-2xl">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Provider Operations Space</h1>
            <p className="text-xs text-neutral-400">
              Manage calendars, customize templates & view real-time payments for <span className="font-bold underline">{business.name}</span>.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (confirm("Reset local appointments, cash logs and reminder templates to default config?")) {
                onResetDatabase();
              }
            }}
            className="px-3.5 py-2 border border-white/10 text-neutral-300 rounded-xl text-xs font-semibold hover:bg-white/5 transition-colors flex items-center gap-2 pointer-events-auto bg-neutral-900/50"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset Database
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-white/10">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-5 py-3.5 font-bold text-xs tracking-wide border-b-2 transition-all pointer-events-auto ${
            activeTab === 'overview' 
              ? 'border-white text-white' 
              : 'border-transparent text-neutral-450 hover:text-neutral-200'
          }`}
        >
          📊 Overview Console
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`px-5 py-3.5 font-bold text-xs tracking-wide border-b-2 transition-all pointer-events-auto ${
            activeTab === 'calendar' 
              ? 'border-white text-white' 
              : 'border-transparent text-neutral-450 hover:text-neutral-200'
          }`}
        >
          📅 Live Appointment Book
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-5 py-3.5 font-bold text-xs tracking-wide border-b-2 transition-all pointer-events-auto ${
            activeTab === 'payments' 
              ? 'border-white text-white' 
              : 'border-transparent text-neutral-450 hover:text-neutral-200'
          }`}
        >
          💳 Revenue & Cash logs
        </button>
        <button
          onClick={() => setActiveTab('reminders')}
          className={`px-5 py-3.5 font-bold text-xs tracking-wide border-b-2 transition-all pointer-events-auto ${
            activeTab === 'reminders' 
              ? 'border-white text-white' 
              : 'border-transparent text-neutral-450 hover:text-neutral-200'
          }`}
        >
          ✉️ Smart Reminders Setup
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Key Metrics Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
              <div className="flex justify-between items-center text-neutral-450">
                <span className="text-xs font-bold uppercase tracking-wide">Gross Earnings</span>
                <span className="p-1.5 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg"><DollarSign className="w-4 h-4" /></span>
              </div>
              <div>
                <h3 className="text-3xl font-black font-mono text-white">${stats.totalEarnings.toLocaleString()}</h3>
                <p className="text-[10px] text-neutral-400 mt-1">Stripe verified payouts channel</p>
              </div>
            </div>

            <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
              <div className="flex justify-between items-center text-neutral-450">
                <span className="text-xs font-bold uppercase tracking-wide">Total Bookings</span>
                <span className="p-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg"><CalendarIcon className="w-4 h-4" /></span>
              </div>
              <div>
                <h3 className="text-3xl font-black font-mono text-white">{stats.activeApptsCount}</h3>
                <p className="text-[10px] text-neutral-400 mt-1">Confirmed appointments active</p>
              </div>
            </div>

            <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
              <div className="flex justify-between items-center text-neutral-450">
                <span className="text-xs font-bold uppercase tracking-wide">Active Repeat Clients</span>
                <span className="p-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg"><Users className="w-4 h-4" /></span>
              </div>
              <div>
                <h3 className="text-3xl font-black font-mono text-white">{stats.uniqueClientsCount}</h3>
                <p className="text-[10px] text-neutral-400 mt-1">Unique contacts stored safely</p>
              </div>
            </div>

            <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
              <div className="flex justify-between items-center text-neutral-450">
                <span className="text-xs font-bold uppercase tracking-wide">In-Service Completion</span>
                <span className="p-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg"><CheckCircle2 className="w-4 h-4" /></span>
              </div>
              <div>
                <h3 className="text-3xl font-black font-mono text-white">{stats.completionRate}%</h3>
                <p className="text-[10px] text-neutral-400 mt-1">Session finish vs cancellations</p>
              </div>
            </div>
          </div>

          {/* Quick Schedule Overview & Activity Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className={`lg:col-span-2 bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <h3 className="text-md font-bold text-white">Recent Appointments Activity</h3>
                <span className="text-xs text-neutral-400">Total: {appointments.length} records</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-neutral-405 border-b border-white/10 font-bold">
                      <th className="py-2.5">Client</th>
                      <th className="py-2.5">Professional</th>
                      <th className="py-2.5">Service Detail</th>
                      <th className="py-2.5">Date & Time</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.slice(0, 5).map((appt) => {
                      const service = business.services.find(s => s.id === appt.serviceId);
                      const staff = business.staff.find(st => st.id === appt.staffId);
                      return (
                        <tr key={appt.id} className="border-b border-white/5 hover:bg-white/5">
                          <td className="py-3">
                            <span className="font-bold text-white block">{appt.clientName}</span>
                            <span className="text-[10px] text-neutral-450">{appt.clientEmail}</span>
                          </td>
                          <td className="py-3 font-medium text-neutral-300">{staff?.name}</td>
                          <td className="py-3 text-neutral-255 font-semibold">{service?.name}</td>
                          <td className="py-3 font-mono">
                            <div className="text-neutral-300">{appt.dateStr}</div>
                            <div className="text-[10px] text-neutral-450">{formatTime(appt.timeSlot)}</div>
                          </td>
                          <td className="py-3 text-right">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border capitalize ${
                              appt.status === 'completed' 
                                ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                                : appt.status === 'cancelled' 
                                  ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                                  : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                            }`}>
                              {appt.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Live reminders logger view */}
            <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <h3 className="text-md font-bold text-white">Live Reminders Sent Feed</h3>
                <span className="text-[10px] bg-neutral-900 border border-white/10 text-white font-extrabold px-1.5 py-0.5 rounded-sm">AUTO PILOT</span>
              </div>

              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {reminderLogs.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 text-xs">
                    <span className="text-xl">📭</span>
                    <p className="mt-1">No reminders logs registered yet.</p>
                  </div>
                ) : (
                  reminderLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-white/5 rounded-2xl border border-white/5 flex gap-3 text-xs">
                      <span className="text-lg">{log.channel === 'email' ? '✉️' : '💬'}</span>
                      <div className="flex-1 space-y-1">
                        <div className="flex justify-between items-center text-neutral-400">
                          <span className="font-bold text-white">{log.clientName}</span>
                          <span>{log.sentAt ? new Date(log.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}</span>
                        </div>
                        <p className="text-[11px] text-neutral-300 line-clamp-2 italic">"{log.content}"</p>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="bg-green-500/10 text-green-405 border border-green-500/20 px-1.5 py-0.5 rounded uppercase text-[9px] font-extrabold">
                            Delivered
                          </span>
                          <span className="text-[9px] text-neutral-500">Timing: {log.timing}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recharts Monthly Revenue Trends */}
          <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-md font-bold text-white flex items-center gap-2">
                  <span className="p-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg"><Activity className="w-4 h-4" /></span>
                  Monthly Revenue Performance Trends
                </h3>
                <p className="text-[11px] text-neutral-450 mt-1">Comparing total booking income against cancellation refunds over the year</p>
              </div>
              <div className="flex gap-4 text-xs font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span className="text-neutral-300 font-mono">Bookings ($)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  <span className="text-neutral-300 font-mono">Refunds ($)</span>
                </div>
              </div>
            </div>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlyData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.4} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }} 
                    itemStyle={{ color: '#fff' }}
                    labelStyle={{ fontWeight: 'bold', color: '#94a3b8' }}
                    formatter={(value: any, name: any) => [`$${value}`, name === 'completed' ? 'Completed Bookings' : 'Refunds']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="completed" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    activeDot={{ r: 8 }} 
                    dot={{ strokeWidth: 2, r: 4 }}
                    name="completed"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="refunded" 
                    stroke="#f43f5e" 
                    strokeWidth={2} 
                    dot={{ strokeWidth: 1, r: 3 }}
                    name="refunded"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* CALENDAR TAB */}
      {activeTab === 'calendar' && (
        <div className="space-y-8 animate-fadeIn">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left side: interactive list of dates and bookings */}
            <div className="lg:col-span-8 space-y-6">
              <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-5`}>
                <div className="flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
                  <h3 className="text-md font-bold text-white">Select Day Schedule</h3>
                  <div className="flex items-center gap-1.5">
                    <Search className="w-4 h-4 text-neutral-400" />
                    <input
                      type="text"
                      placeholder="Search Client Name, email..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="border border-white/10 rounded-lg px-3 py-1 text-xs bg-white/5 text-white placeholder-neutral-400 focus:outline-none focus:border-white/20"
                    />
                  </div>
                </div>

                {/* mini calendar tape selector */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {currentMonthDateList.map(dateStr => {
                    const parsed = dateStr.split('-');
                    const obj = new Date(Number(parsed[0]), Number(parsed[1]) - 1, Number(parsed[2]));
                    const isSelected = selectedCalendarDate === dateStr;
                    const bookingsCount = appointments.filter(a => a.dateStr === dateStr && a.status !== 'cancelled').length;

                    return (
                      <button
                        key={dateStr}
                        id={`admin-date-${dateStr}`}
                        onClick={() => setSelectedCalendarDate(dateStr)}
                        className={`flex-shrink-0 w-14 py-3 rounded-2xl flex flex-col items-center justify-center border transition-all focus:outline-none pointer-events-auto ${
                          isSelected 
                            ? `${activeThemeButtonCls} border-transparent shadow-xs` 
                            : 'bg-white/5 border-white/10 text-neutral-300 hover:border-white/20 hover:bg-white/5'
                        }`}
                      >
                        <span className="text-[9px] uppercase font-bold tracking-wider">
                          {obj.toLocaleDateString('en', { weekday: 'short' })}
                        </span>
                        <span className="text-base font-black font-mono mt-0.5">
                          {obj.getDate()}
                        </span>
                        {bookingsCount > 0 && (
                          <span className={`w-1.5 h-1.5 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-blue-400'}`}></span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Day bookings cards list */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-widest border-b pb-2">
                    Booked slots on {formatDate(selectedCalendarDate)}
                  </h4>

                  {filteredAppointments.filter(a => a.dateStr === selectedCalendarDate).length === 0 ? (
                    <div className="text-center py-16 border border-dashed border-white/10 rounded-3xl text-neutral-400 space-y-2 bg-white/5">
                      <span className="text-3xl">☕</span>
                      <p className="text-xs font-semibold">No schedules reserved on {formatDate(selectedCalendarDate)}.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredAppointments
                        .filter(a => a.dateStr === selectedCalendarDate)
                        .sort((a,b) => a.timeSlot.localeCompare(b.timeSlot))
                        .map(appt => {
                          const service = business.services.find(s => s.id === appt.serviceId);
                          const staff = business.staff.find(st => st.id === appt.staffId);
                          const isSelectedFile = selectedAppointment?.id === appt.id;

                          return (
                            <button
                              key={appt.id}
                              id={`appt-card-${appt.id}`}
                              onClick={() => {
                                setSelectedAppointment(appt);
                                setIsRescheduling(false);
                              }}
                              className={`w-full text-left p-4 rounded-2xl border transition-all hover:bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 focus:outline-none pointer-events-auto ${
                                isSelectedFile 
                                  ? 'border-2 border-white bg-white/10 ring-1 ring-white' 
                                  : 'border-white/10 bg-white/5'
                              }`}
                            >
                              <div className="flex gap-4 items-start">
                                <span className="font-mono font-bold text-xs bg-neutral-950 border border-white/10 text-white rounded-lg px-2.5 py-1.5 h-fit">
                                  {formatTime(appt.timeSlot)}
                                </span>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-white text-sm">{appt.clientName}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border capitalize ${
                                      appt.status === 'completed' 
                                        ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                                        : appt.status === 'cancelled' 
                                          ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                                          : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25'
                                    }`}>
                                      {appt.status}
                                    </span>
                                  </div>
                                  <p className="text-xs text-neutral-300 font-medium">Service Name: <span className="font-bold">{service?.name}</span></p>
                                  <p className="text-xs text-neutral-400 font-semibold">Assigned Specialist: {staff?.name}</p>
                                </div>
                              </div>

                              <div className="flex items-center gap-4 text-right">
                                <div>
                                  <p className="text-xs text-neutral-400">Total Charged</p>
                                  <p className="font-extrabold font-mono text-white text-md">${appt.pricePaid}</p>
                                </div>
                                <span className="text-neutral-500">❯</span>
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right side: Selected schedule metadata drawer */}
            <div className="lg:col-span-4 space-y-6">
              {!selectedAppointment ? (
                <div className="bg-[#0a1628]/40 rounded-3xl p-8 text-center border border-white/5 text-neutral-450 space-y-3">
                  <span className="text-4xl text-neutral-500">📂</span>
                  <p className="text-xs font-semibold">Select an active slot from the bookings feed to manage details, reschedule timings, or trigger refunds.</p>
                </div>
              ) : (
                <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl border ${activeThemeBorderCls} p-6 space-y-6 shadow-md`}>
                  <div className="flex justify-between items-center border-b border-white/10 pb-3.5">
                    <div>
                      <span className="text-[10px] text-neutral-450 font-bold uppercase tracking-wider block">ID Ref: {selectedAppointment.id}</span>
                      <h3 className="font-extrabold text-white text-md">Schedule Manager</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedAppointment(null)}
                      className="text-neutral-450 hover:text-white font-bold text-sm pointer-events-auto"
                    >
                      ✕
                    </button>
                  </div>

                  {/* General client details */}
                  <div className="space-y-4 text-xs font-medium">
                    <div className="space-y-1">
                      <span className="text-neutral-400 block font-bold text-[10px]">CLIENT CONTACT</span>
                      <p className="font-bold text-white text-sm">{selectedAppointment.clientName}</p>
                      <div className="space-y-0.5 text-neutral-400">
                        <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-neutral-500" /> {selectedAppointment.clientEmail}</p>
                        <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-neutral-500" /> {selectedAppointment.clientPhone}</p>
                      </div>
                    </div>

                    {selectedAppointment.notes && (
                      <div className="p-3 bg-neutral-950/30 rounded-xl border border-white/5">
                        <span className="text-neutral-400 block font-bold text-[9px] mb-1">NOTES</span>
                        <p className="text-neutral-300 italic">"{selectedAppointment.notes}"</p>
                      </div>
                    )}
                  </div>

                  {/* Inline Rescheduling utility */}
                  {isRescheduling ? (
                    <form onSubmit={handleRescheduleSubmit} className="p-4 bg-neutral-950/30 border border-white/5 rounded-2xl space-y-4">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wide">Reschedule Date & Hour</h4>
                      
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 mb-0.5">Date</label>
                          <input
                            type="date"
                            required
                            value={newRescheduleDate}
                            onChange={e => setNewRescheduleDate(e.target.value)}
                            className="bg-neutral-950 text-white border border-white/10 rounded-lg px-2.5 py-1.5 w-full text-xs focus:outline-none focus:border-white/20"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 mb-0.5">Select Time</label>
                          <select
                            required
                            value={newRescheduleTime}
                            onChange={e => setNewRescheduleTime(e.target.value)}
                            className="bg-neutral-950 text-white border border-white/10 rounded-lg px-2.5 py-1.5 w-full text-xs font-bold font-mono focus:outline-none focus:border-white/20"
                          >
                            <option value="" className="bg-neutral-950">Choose hour...</option>
                            {generateTimeSlots(
                              business.staff.find(st => st.id === selectedAppointment.staffId)?.workHours.start || '09:00',
                              business.staff.find(st => st.id === selectedAppointment.staffId)?.workHours.end || '17:00',
                              business.services.find(s => s.id === selectedAppointment.serviceId)?.durationMin || 45
                            ).map(t => (
                              <option key={t} value={t} className="bg-neutral-950">{formatTime(t)}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setIsRescheduling(false)}
                          className="w-1/2 py-2 border border-white/10 text-neutral-300 hover:bg-white/5 rounded-lg font-bold pointer-events-auto bg-neutral-900/50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className={`w-1/2 py-2 rounded-lg font-bold text-white pointer-events-auto ${activeThemeButtonCls}`}
                        >
                          Save Timing
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-2">
                      {selectedAppointment.status === 'upcoming' && (
                        <>
                          <button
                            id="admin-reschedule-btn"
                            onClick={() => {
                              setNewRescheduleDate(selectedAppointment.dateStr);
                              setNewRescheduleTime(selectedAppointment.timeSlot);
                              setIsRescheduling(true);
                            }}
                            className="w-full py-2.5 border border-white/10 hover:bg-white/5 rounded-xl text-neutral-200 text-xs font-bold transition-all pointer-events-auto bg-neutral-900/50"
                          >
                            🔄 Reschedule timing
                          </button>
                          
                          <button
                            id="admin-complete-btn"
                            onClick={() => handleMarkCompleted(selectedAppointment.id)}
                            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all pointer-events-auto ${activeThemeButtonCls}`}
                          >
                            ✓ Mark session completed
                          </button>
                        </>
                      )}

                      {selectedAppointment.status !== 'cancelled' && (
                        <button
                          id="admin-cancel-btn"
                          onClick={() => handleCancelAppointment(selectedAppointment.id)}
                          className="w-full py-2.5 hover:bg-rose-500/10 text-rose-400 border border-transparent rounded-xl text-xs font-bold transition-all pointer-events-auto"
                        >
                          ⚠️ Cancel & refund customer
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PAYMENTS TAB */}
      {activeTab === 'payments' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Custom vector chart of income payouts */}
          <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div>
                <h3 className="text-md font-bold text-white">Weekly Payout Distributions</h3>
                <p className="text-[11px] text-neutral-400">Total processed Stripe charges since activation</p>
              </div>
              <span className="font-extrabold text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-md">
                STRIPE AUTH: LIVE
              </span>
            </div>

            {/* Custom SVG responsive chart because standard Recharts isn't installed */}
            <div className="pt-4">
              <div className="flex justify-between items-end h-44 gap-4 px-2 select-none border-b border-white/10">
                {[
                  { label: 'Mon', amount: 120, pct: 'h-[30%]' },
                  { label: 'Tue', amount: 350, pct: 'h-[65%]' },
                  { label: 'Wed', amount: 95, pct: 'h-[25%]' },
                  { label: 'Thu', amount: 480, pct: 'h-[90%]' },
                  { label: 'Fri', amount: 285, pct: 'h-[55%]' },
                  { label: 'Sat', amount: 160, pct: 'h-[40%]' },
                  { label: 'Sun', amount: 0, pct: 'h-[5%]' }
                ].map((bar, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center justify-end h-full gap-2 group">
                    <span className="text-[10px] font-bold font-mono text-neutral-350 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      ${bar.amount}
                    </span>
                    <div className={`w-full ${bar.pct} ${activeThemeButtonCls} rounded-t-lg transition-all duration-500 hover:opacity-80`}></div>
                    <span className="text-[10px] font-bold text-neutral-400 mb-1.5">{bar.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recharts Monthly Revenue Trends */}
          <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-md font-bold text-white flex items-center gap-2">
                  <span className="p-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg"><Activity className="w-4 h-4" /></span>
                  Monthly Revenue Performance Trends
                </h3>
                <p className="text-[11px] text-neutral-450 mt-1">Comparing total booking income against cancellation refunds over the year</p>
              </div>
              <div className="flex gap-4 text-xs font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span className="text-neutral-300 font-mono">Bookings ($)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  <span className="text-neutral-300 font-mono">Refunds ($)</span>
                </div>
              </div>
            </div>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlyData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.4} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    fontWeight="bold"
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }} 
                    itemStyle={{ color: '#fff' }}
                    labelStyle={{ fontWeight: 'bold', color: '#94a3b8' }}
                    formatter={(value: any, name: any) => [`$${value}`, name === 'completed' ? 'Completed Bookings' : 'Refunds']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="completed" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    activeDot={{ r: 8 }} 
                    dot={{ strokeWidth: 2, r: 4 }}
                    name="completed"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="refunded" 
                    stroke="#f43f5e" 
                    strokeWidth={2} 
                    dot={{ strokeWidth: 1, r: 3 }}
                    name="refunded"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stripe charges datatable */}
          <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
            <h3 className="text-md font-bold text-white">Charges Ledger</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-medium">
                <thead>
                  <tr className="text-neutral-400 border-b border-white/10 font-bold">
                    <th className="py-2.5">Transaction ID</th>
                    <th className="py-2.5">Date</th>
                    <th className="py-2.5">Client</th>
                    <th className="py-2.5">Service item</th>
                    <th className="py-2.5">Card Last 4</th>
                    <th className="py-2.5">Amount</th>
                    <th className="py-2.5 text-right">Refund Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-neutral-450 bg-white/5 rounded-2xl">
                        No transactions registered yet.
                      </td>
                    </tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="py-3 font-mono text-neutral-400">{p.id}</td>
                        <td className="py-3 text-neutral-350">{p.date}</td>
                        <td className="py-3 font-bold text-white">{p.clientName}</td>
                        <td className="py-3 text-neutral-300">{p.serviceName}</td>
                        <td className="py-3 font-mono text-neutral-450">•••• •••• •••• {p.cardLast4}</td>
                        <td className="py-3 font-extrabold font-mono text-white">${p.amount.toFixed(2)}</td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                            p.status === 'succeeded' 
                              ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                              : 'bg-red-500/10 text-red-400 border-red-500/20 line-through'
                          }`}>
                            {p.status === 'succeeded' ? 'Verified charge' : 'Refunded'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REMINDERS TAB */}
      {activeTab === 'reminders' && (
        <div className="space-y-8 animate-fadeIn">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left side: interactive templates editor */}
            <div className="space-y-6">
              <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <div>
                    <h3 className="text-md font-bold text-white">Automated Reminder Presets</h3>
                    <p className="text-[11px] text-neutral-400">Live variables auto-replaced: <code className="bg-white/10 p-0.5 rounded font-bold text-neutral-200">{"{{client_name}}"}</code>, <code className="bg-white/10 p-0.5 rounded font-bold text-neutral-200">{"{{time}}"}</code>...</p>
                  </div>
                </div>

                {reminderTemplates.map((template) => (
                  <div key={template.id} className="p-4 bg-neutral-950/30 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="flex items-center gap-1.5 font-bold text-xs capitalize text-neutral-200">
                        {template.channel === 'email' ? '✉️ Email Template' : '💬 SMS Template'} — 
                        <span className="text-neutral-400 text-[10px] tracking-wide uppercase">Trigger: {template.trigger}</span>
                      </span>

                      <button
                        onClick={() => handleDispatchManualTestReminder(template.id)}
                        className="py-1 px-3 border border-white/10 hover:bg-white/5 text-neutral-350 rounded-lg text-[10px] font-bold transition-all pointer-events-auto bg-neutral-900/50"
                      >
                        ⚡ Dispatch dummy test
                      </button>
                    </div>

                    {template.subject !== undefined && (
                      <div>
                        <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-wider mb-0.5">Subject Template</label>
                        <input
                          type="text"
                          value={template.subject}
                          onChange={e => onUpdateTemplate(template.id, template.body, e.target.value)}
                          className="w-full text-xs font-bold font-sans bg-neutral-950 border border-white/10 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-white/20"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-semibold text-neutral-400 uppercase tracking-wider mb-0.5">Message Body</label>
                      <textarea
                        rows={5}
                        value={template.body}
                        onChange={e => onUpdateTemplate(template.id, e.target.value, template.subject)}
                        className="w-full text-xs font-mono bg-neutral-950 border border-white/10 text-neutral-350 rounded-lg px-2.5 py-2 focus:outline-none focus:border-white/20"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right side: Complete Log outputs and test simulator */}
            <div className="space-y-6">
              <div className={`bg-[#0a1628]/70 backdrop-blur-md rounded-3xl p-6 border ${activeThemeBorderCls} shadow-md space-y-4`}>
                <h3 className="text-md font-bold text-white border-b border-white/10 pb-3 mb-2">Automated Notifications Log Feed</h3>
                
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {reminderLogs.length === 0 ? (
                    <div className="text-center py-20 text-neutral-400 space-y-2">
                      <span className="text-3xl">📭</span>
                      <p className="text-xs font-semibold">No communications have been dispatched yet.</p>
                    </div>
                  ) : (
                    reminderLogs.map(log => (
                      <div key={log.id} className="p-4 bg-neutral-950/30 border border-white/5 rounded-2xl space-y-2">
                        <div className="flex justify-between items-center text-xs text-neutral-400">
                          <span className="font-bold text-white">{log.clientName} ({log.channel.toUpperCase()})</span>
                          <span>{log.sentAt ? formatDate(log.sentAt.split('T')[0]) : ''}</span>
                        </div>
                        <div className="text-[11px] font-mono text-neutral-300 bg-neutral-950/40 p-3 rounded-lg border border-white/5 italic">
                          "{log.content}"
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] text-neutral-400">Trigger: {log.timing}</span>
                          <span className="text-green-400 bg-green-500/10 px-2 py-0.5 text-[9px] uppercase font-extrabold border border-green-500/25 rounded-md">
                            ★ Sent Successfully
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
