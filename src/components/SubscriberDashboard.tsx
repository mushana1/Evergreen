import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Users, 
  Globe, 
  Plus, 
  Trash2, 
  Edit2, 
  ExternalLink, 
  Sparkles, 
  DollarSign, 
  Building, 
  CreditCard, 
  Check, 
  LogOut,
  Calendar,
  Lock,
  Loader2
} from 'lucide-react';
import { formatPrice, CURRENCY_SYMBOLS } from '../utils';

interface Subscriber {
  id: string;
  business_name: string;
  owner_name: string;
  email: string;
  slug: string;
  plan: 'starter' | 'pro';
  theme: string;
  stripe_connect_id: string | null;
  status?: string;
  warningMessage?: string;
  currency?: string;
}

interface Service {
  id: string;
  name: string;
  duration_mins: number;
  price: number;
}

interface Staff {
  id: string;
  name: string;
  title: string;
  serviceIds: string[];
}

interface Booking {
  id: string;
  customer_email: string;
  customer_name?: string;
  customer_phone?: string;
  datetime: string;
  amount_paid: number;
  serviceName: string;
  staffName: string;
  stripe_payment_id: string;
}

interface Earnings {
  today: number;
  week: number;
  total: number;
  fee_estimate: number;
  payout_estimate: number;
}

interface SubscriberDashboardProps {
  subscriber: Subscriber;
  token: string;
  onLogout: () => void;
}

const themeMap: Record<string, string> = {
  'salon': 'Bloom (Salon)',
  'coach': 'Zenith (Coach)',
  'nurse': 'CarePoint (Nurse)',
  'tutor': 'Apex (Tutor)',
  'consultant': 'Vanguard (Consultant)'
};

export default function SubscriberDashboard({ subscriber, token, onLogout }: SubscriberDashboardProps) {
  const [activeTab, setActiveTab] = useState<'services' | 'staff' | 'booking' | 'bookings'>('services');
  const [profile, setProfile] = useState<Subscriber>(subscriber);
  const [services, setServices] = useState<Service[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [earnings, setEarnings] = useState<Earnings>({ today: 0, week: 0, total: 0, fee_estimate: 0, payout_estimate: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [simulatingWebhook, setSimulatingWebhook] = useState(false);

  // Forms states
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [srvName, setSrvName] = useState('');
  const [srvDuration, setSrvDuration] = useState(45);
  const [srvPrice, setSrvPrice] = useState(50);

  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffTitle, setStaffTitle] = useState('');
  const [staffServiceIds, setStaffServiceIds] = useState<string[]>([]);

  const [connectingStripe, setConnectingStripe] = useState(false);
  const [apiTheme, setApiTheme] = useState(subscriber.theme || 'salon');
  const [apiCurrency, setApiCurrency] = useState(subscriber.currency || 'GBP');

  // Stripe Express Onboarding Wizard States
  const [showStripeWizard, setShowStripeWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardCountry, setWizardCountry] = useState('GB');
  const [wizardBankName, setWizardBankName] = useState('Barclays Bank');
  const [wizardSortCode, setWizardSortCode] = useState('20-45-85');
  const [wizardAccountNum, setWizardAccountNum] = useState('78105524');
  const [wizardRoutingNum, setWizardRoutingNum] = useState('111000025');
  const [wizardOwnerName, setWizardOwnerName] = useState(subscriber.owner_name || '');
  const [wizardEmail, setWizardEmail] = useState(subscriber.email || '');
  const [wizardOTP, setWizardOTP] = useState('');
  const [wizardVerified, setWizardVerified] = useState(false);
  const [isWizardSubmitting, setIsWizardSubmitting] = useState(false);
  const [wizardError, setWizardError] = useState<string | null>(null);

  // Callback message from redirect onboarding
  const [conSuccessMsg, setConSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    // Check if URL has Stripe success flag
    const params = new URLSearchParams(window.location.search);
    if (params.get('stripe_callback') === 'success') {
      setConSuccessMsg("🎉 Your bank account is linked successfully using Stripe Connect Express! Customer payments will credit your balance instantly.");
      // Clear query params to keep URL clean
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    fetchDashboardData();
  }, [subscriber, token]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [servicesRes, staffRes, earningsRes, bookingsRes, meRes] = await Promise.all([
        fetch('/api/subscriber/services', { headers }),
        fetch('/api/subscriber/staff', { headers }),
        fetch('/api/stripe/earnings-summary', { headers }),
        fetch('/api/subscriber/bookings', { headers }),
        fetch('/api/auth/me', { headers })
      ]);

      if (servicesRes.ok) setServices(await servicesRes.json());
      if (staffRes.ok) setStaff(await staffRes.json());
      if (earningsRes.ok) setEarnings(await earningsRes.json());
      if (bookingsRes.ok) setBookings(await bookingsRes.json());
      if (meRes.ok) {
        const data = await meRes.json();
        setProfile(data.subscriber);
        setApiCurrency(data.subscriber.currency || 'GBP');
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  // Service Handlers
  const handleOpenAddService = () => {
    setEditingService(null);
    setSrvName('');
    setSrvDuration(45);
    setSrvPrice(55);
    setIsServiceModalOpen(true);
  };

  const handleOpenEditService = (service: Service) => {
    setEditingService(service);
    setSrvName(service.name);
    setSrvDuration(service.duration_mins);
    setSrvPrice(service.price);
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvName || srvDuration <= 0 || srvPrice <= 0) return;

    try {
      const isEdit = !!editingService;
      const url = isEdit ? `/api/subscriber/services/${editingService.id}` : '/api/subscriber/services';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: srvName,
          duration_mins: Number(srvDuration),
          price: Number(srvPrice)
        })
      });

      if (!res.ok) throw new Error("Failed to secure service ledger model.");
      
      setIsServiceModalOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service? All assigned staff mappings will be removed.")) return;
    try {
      const res = await fetch(`/api/subscriber/services/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to delete service.");
      fetchDashboardData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Staff Handlers
  const handleOpenAddStaff = () => {
    setEditingStaff(null);
    setStaffName('');
    setStaffTitle('');
    setStaffServiceIds([]);
    setIsStaffModalOpen(true);
  };

  const handleOpenEditStaff = (staffMember: Staff) => {
    setEditingStaff(staffMember);
    setStaffName(staffMember.name);
    setStaffTitle(staffMember.title);
    setStaffServiceIds(staffMember.serviceIds || []);
    setIsStaffModalOpen(true);
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffTitle || staffServiceIds.length === 0) {
      alert("Please provide name, title, and map at least one service.");
      return;
    }

    try {
      const isEdit = !!editingStaff;
      const url = isEdit ? `/api/subscriber/staff/${editingStaff.id}` : '/api/subscriber/staff';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: staffName,
          title: staffTitle,
          serviceIds: staffServiceIds
        })
      });

      if (!res.ok) throw new Error("Failed to map provider settings.");
      
      setIsStaffModalOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const toggleStaffServiceId = (serviceId: string) => {
    if (staffServiceIds.includes(serviceId)) {
      setStaffServiceIds(staffServiceIds.filter(id => id !== serviceId));
    } else {
      setStaffServiceIds([...staffServiceIds, serviceId]);
    }
  };

  const handleDeleteStaff = async (id: string) => {
    if (!confirm("Are you sure you want to dismiss this staff member?")) return;
    try {
      const res = await fetch(`/api/subscriber/staff/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Failed to execute dismissal.");
      fetchDashboardData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Theme Updater
  const handleThemeChange = async (theme: string) => {
    try {
      const res = await fetch('/api/auth/theme', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ theme })
      });
      if (!res.ok) throw new Error("Failed to swap business skin.");
      setApiTheme(theme);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Currency Updater
  const handleCurrencyChange = async (currency: string) => {
    try {
      const res = await fetch('/api/auth/currency', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currency })
      });
      if (!res.ok) throw new Error("Failed to update currency settings.");
      setApiCurrency(currency);
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Stripe Connect Onboarding Link
  const handleConnectStripe = async () => {
    setConnectingStripe(true);
    try {
      const res = await fetch('/api/stripe/connect', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Connect launch error.");

      if (data.simulated) {
        setConSuccessMsg(null);
        setWizardError(null);
        setWizardStep(1);
        setWizardCountry(apiCurrency === 'GBP' ? 'GB' : apiCurrency === 'USD' ? 'US' : 'EU');
        setShowStripeWizard(true);
      } else {
        // Redirect to real Stripe Connect portal
        window.location.href = data.url;
      }
    } catch (err: any) {
      setConSuccessMsg(null);
      setWizardError(null);
      setWizardStep(1);
      setShowStripeWizard(true);
    } finally {
      setConnectingStripe(false);
    }
  };

  const handleCompleteStripeOnboard = async () => {
    setIsWizardSubmitting(true);
    try {
      const response = await fetch('/api/stripe/connect/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          bankName: wizardBankName,
          sortCode: wizardSortCode,
          accountNumber: wizardAccountNum,
          country: wizardCountry
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to submit bank connection credentials.");
      
      setConSuccessMsg(`🎉 Stripe Connect Express Linked successfully! Payments sent to ${wizardBankName} (****${wizardAccountNum.slice(-4)}) will credit your account. The platform automatically retains a 3% fee on checkouts.`);
      setShowStripeWizard(false);
      fetchDashboardData();
    } catch (err: any) {
      alert("Verification error: " + err.message);
    } finally {
      setIsWizardSubmitting(false);
    }
  };

  const triggerWebhookSimulation = async (type: string) => {
    setSimulatingWebhook(true);
    try {
      if (type === "reset_status") {
        const response = await fetch('/api/stripe/simulation-reset', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          fetchDashboardData();
        }
        return;
      }

      let payload: any = {
        id: "evt_" + Math.random().toString(36).substring(2, 10),
        type,
        data: {
          object: {}
        }
      };

      if (type === "invoice.payment_failed") {
        payload.data.object = {
          customer: profile.stripe_customer_id || "cus_placeholder"
        };
      } else if (type === "customer.subscription.deleted") {
        payload.data.object = {
          customer: profile.stripe_customer_id || "cus_placeholder"
        };
      } else if (type === "account.application.deauthorized") {
        payload.data.object = {
          account: profile.stripe_connect_id || "acct_placeholder"
        };
        payload.account = profile.stripe_connect_id || "acct_placeholder";
      }

      const response = await fetch('/api/webhooks/stripe', {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setTimeout(() => {
          fetchDashboardData();
        }, 800);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSimulatingWebhook(false);
    }
  };

  const domainUrl = `${window.location.protocol}//${window.location.host}`;
  const bookingPageShortUrl = `/book/${subscriber.slug}`;
  const absoluteBookingPageUrl = `${domainUrl}${bookingPageShortUrl}`;

  if (loading && services.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs text-neutral-400 font-semibold tracking-wider font-sans uppercase">Synchronizing live tenant ledger...</p>
      </div>
    );
  }

  return (
    <div className="w-full px-4 space-y-8 max-w-7xl mx-auto">
      {/* Title Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-linear-to-br from-white/95 to-slate-50/90 dark:from-neutral-850 dark:to-neutral-900 p-6 rounded-3xl border border-sky-100 dark:border-neutral-750/70 shadow-sm transition-colors duration-250">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-neutral-900 dark:bg-neutral-800 text-white rounded-2xl">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider block w-fit border dark:border-indigo-900/60 leading-none">
              SUBSCRIBER PORTAL ({subscriber.plan} level)
            </span>
            <h2 className="text-xl font-extrabold text-neutral-900 dark:text-neutral-100 mt-1.5">{subscriber.business_name}</h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">{subscriber.owner_name} ({subscriber.email})</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 font-bold text-xs rounded-xl flex items-center gap-2 transition-all pointer-events-auto cursor-pointer border dark:border-neutral-700"
          >
            <LogOut className="w-3.5 h-3.5" /> Log Out
          </button>
        </div>
      </div>

      {profile.warningMessage && (
        <div id="stripe-connect-warning-banner" className="bg-rose-50 dark:bg-rose-950/45 border border-rose-150 dark:border-rose-900/50 rounded-2xl p-4 text-xs font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-3 animate-fadeIn transition-colors">
          <span className="text-lg">⚠️</span>
          <div className="flex-1 text-left">
            <span className="font-extrabold uppercase tracking-wide block text-[10px] text-rose-600 dark:text-rose-400 mb-0.5">Account Status Warning</span>
            <span>{profile.warningMessage}</span>
          </div>
        </div>
      )}

      {conSuccessMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-150 dark:border-emerald-900/50 rounded-2xl p-4 text-xs font-semibold text-emerald-800 dark:text-emerald-300 animate-fadeIn transition-colors">
          {conSuccessMsg}
        </div>
      )}

      {/* Dynamic Dashboard Statistics & Earnings Overview Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-neutral-850 p-6 rounded-3xl border border-sky-100 dark:border-neutral-750/70 shadow-xs transition-all flex items-center gap-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider block">Today's Earnings</span>
            <p className="text-xl font-mono font-extrabold text-[#10b981] dark:text-[#34d399] mt-1">{formatPrice(earnings.today, apiCurrency)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-850 p-6 rounded-3xl border border-sky-100 dark:border-neutral-750/70 shadow-xs transition-all flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/35 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-450" />
          </div>
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider block">This Week's Earnings</span>
            <p className="text-xl font-mono font-extrabold text-[#3b82f6] dark:text-[#60a5fa] mt-1">{formatPrice(earnings.week, apiCurrency)}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-850 p-6 rounded-3xl border border-sky-100 dark:border-neutral-750/70 shadow-xs transition-all flex items-center gap-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/35 text-amber-600 dark:text-amber-400 rounded-2xl">
            <Sparkles className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider block">Total Earnings to Date</span>
            <p className="text-xl font-mono font-extrabold text-[#f59e0b] dark:text-[#fbbf24] mt-1">{formatPrice(earnings.total, apiCurrency)}</p>
          </div>
        </div>
      </div>

      {/* Tabs Selector Bar */}
      <div className="flex border-b border-neutral-200 dark:border-neutral-850 flex-wrap">
        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-3 font-bold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 pointer-events-auto cursor-pointer ${
            activeTab === 'services' 
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400' 
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-200'
          }`}
        >
          <Briefcase className="w-4 h-4" /> My Services
        </button>

        <button
          onClick={() => setActiveTab('staff')}
          className={`px-4 py-3 font-bold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 pointer-events-auto cursor-pointer ${
            activeTab === 'staff' 
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400' 
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-200'
          }`}
        >
          <Users className="w-4 h-4" /> My Staff
        </button>

        <button
          onClick={() => setActiveTab('booking')}
          className={`px-4 py-3 font-bold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 pointer-events-auto cursor-pointer ${
            activeTab === 'booking' 
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400' 
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-200'
          }`}
        >
          <Globe className="w-4 h-4" /> My Booking Page
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-3 font-bold text-xs uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 pointer-events-auto cursor-pointer ${
            activeTab === 'bookings' 
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400' 
              : 'border-transparent text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-200'
          }`}
        >
          <Calendar className="w-4 h-4" /> My Bookings
        </button>
      </div>

      {/* ==========================================
          TAB 1: SERVICES TAB
          ========================================== */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center sm:flex-row flex-col gap-3">
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Services Catalog Ledger</h3>
              <p className="text-xs text-neutral-400 dark:text-neutral-500">Total: {services.length} active consumer offerings.</p>
            </div>
            <button
              onClick={handleOpenAddService}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all pointer-events-auto cursor-pointer shadow-3xs"
            >
              <Plus className="w-4 h-4" /> Add New Service
            </button>
          </div>

          <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750/70 overflow-hidden shadow-sm transition-colors duration-250">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-neutral-805 border-b border-neutral-100 dark:border-neutral-750 text-[10px] font-extrabold uppercase text-neutral-400 dark:text-neutral-450 tracking-wider">
                    <th className="py-4.5 px-6">Service Name</th>
                    <th className="py-4.5 px-6">Duration</th>
                    <th className="py-4.5 px-6">Base Cost</th>
                    <th className="py-4.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-neutral-100 dark:divide-neutral-750">
                  {services.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-10 text-neutral-400 dark:text-neutral-500 font-medium">
                        No service products mapped! Click + Add New Service to construct the catalog.
                      </td>
                    </tr>
                  ) : (
                    services.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-neutral-800/40 transition-colors">
                        <td className="py-4 px-6 font-bold text-neutral-900 dark:text-neutral-100">{s.name}</td>
                        <td className="py-4 px-6 font-mono text-neutral-500 dark:text-neutral-400">{s.duration_mins} mins</td>
                        <td className="py-4 px-6 font-mono font-bold text-green-700 dark:text-green-400">{formatPrice(s.price, apiCurrency)}</td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEditService(s)}
                            className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-neutral-700 rounded-lg border border-neutral-150 dark:border-neutral-700 bg-white dark:bg-neutral-800 transition-all pointer-events-auto cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteService(s.id)}
                            className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-neutral-700 rounded-lg border border-neutral-150 dark:border-neutral-700 bg-white dark:bg-neutral-800 transition-all pointer-events-auto cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* ==========================================
          TAB 2: STAFF TAB
          ========================================== */}
      {activeTab === 'staff' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center sm:flex-row flex-col gap-3">
            <div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Assigned Team specialists</h3>
              <p className="text-xs text-neutral-400 dark:text-neutral-500">Manage directory and maps which provider handles matching services.</p>
            </div>
            <button
              onClick={handleOpenAddStaff}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all pointer-events-auto cursor-pointer shadow-3xs"
            >
              <Plus className="w-4 h-4" /> Add New Staff
            </button>
          </div>

          <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750/70 overflow-hidden shadow-sm transition-colors duration-250">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-neutral-805 border-b border-neutral-100 dark:border-neutral-750 text-[10px] font-extrabold uppercase text-neutral-400 dark:text-neutral-450 tracking-wider">
                    <th className="py-4.5 px-6">Name</th>
                    <th className="py-4.5 px-6">Role / Title</th>
                    <th className="py-4.5 px-6">Assigned Services</th>
                    <th className="py-4.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-neutral-100 dark:divide-neutral-750">
                  {staff.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-10 text-neutral-400 dark:text-neutral-505 font-medium">
                        No team professionals recorded! Click + Add New Staff to register providers.
                      </td>
                    </tr>
                  ) : (
                    staff.map(st => {
                      const matchedSrvNames = services
                        .filter(srv => st.serviceIds?.includes(srv.id))
                        .map(srv => srv.name);

                      return (
                        <tr key={st.id} className="hover:bg-slate-50/50 dark:hover:bg-neutral-800/40 transition-colors">
                          <td className="py-4 px-6 font-bold text-neutral-900 dark:text-neutral-100">{st.name}</td>
                          <td className="py-4 px-6 text-neutral-500 dark:text-neutral-400 font-medium">{st.title}</td>
                          <td className="py-4 px-6">
                            {matchedSrvNames.length === 0 ? (
                              <span className="text-[10px] uppercase font-bold text-rose-500 px-2 py-0.5 bg-rose-50 dark:bg-rose-950/35 border border-rose-100 dark:border-rose-900/60 rounded-md">Unassigned</span>
                            ) : (
                              <div className="flex flex-wrap gap-1.5 max-w-sm">
                                {matchedSrvNames.map((n, i) => (
                                  <span key={i} className="text-[9px] font-bold text-slate-705 dark:text-slate-300 px-2 py-0.5 bg-slate-100 dark:bg-neutral-800 rounded-md truncate max-w-[150px] border dark:border-neutral-700">
                                    {n}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-4 px-6 text-right space-x-2">
                            <button
                              onClick={() => handleOpenEditStaff(st)}
                              className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-neutral-700 rounded-lg border border-neutral-150 dark:border-neutral-750 bg-white dark:bg-neutral-800 transition-all pointer-events-auto cursor-pointer"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteStaff(st.id)}
                              className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-neutral-700 rounded-lg border border-neutral-150 dark:border-neutral-750 bg-white dark:bg-neutral-800 transition-all pointer-events-auto cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          TAB 3: MY BOOKING PAGE TAB & STRIPE CONNECT
          ========================================== */}
      {activeTab === 'booking' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
          
          {/* Left Block: Routing & Visual settings */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Live address settings */}
            <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750/70 p-6 space-y-4 shadow-sm transition-colors duration-250">
              <h4 className="text-sm font-bold text-neutral-955 dark:text-neutral-100 border-b dark:border-neutral-750 pb-2">Public Booking Address</h4>
              
              <div className="space-y-4">
                <p className="text-xs text-neutral-550 dark:text-neutral-400">Below is the unique client-facing booking page for your brand. Customers can reserve resources instantly.</p>
                <div className="flex gap-2 items-center sm:flex-row flex-col">
                  <input
                    type="text"
                    readOnly
                    value={absoluteBookingPageUrl}
                    className="w-full bg-slate-55 dark:bg-neutral-900 px-4.5 py-3 text-xs rounded-xl font-mono text-slate-650 dark:text-neutral-300 border border-sky-100 dark:border-neutral-750/80 focus:outline-none transition-colors"
                  />
                  <a
                    href={bookingPageShortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4.5 py-3 bg-neutral-900 dark:bg-neutral-800 text-white dark:text-neutral-250 rounded-xl text-xs font-bold hover:bg-neutral-850 dark:hover:bg-neutral-700 border dark:border-neutral-700 flex items-center justify-center gap-1.5 transition-all whitespace-nowrap pointer-events-auto w-full sm:w-auto cursor-pointer"
                  >
                    Launch Page <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Custom Theme Skin Settings */}
            <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750/70 p-6 space-y-4 shadow-sm transition-colors duration-250">
              <div className="flex border-b dark:border-neutral-750 pb-2 justify-between items-center">
                <h4 className="text-sm font-bold text-neutral-950 dark:text-neutral-100">Active Brand Booking Skin</h4>
                <div className="text-[10px] bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border dark:border-sky-900/40 font-extrabold px-2 py-0.5 rounded-md leading-none">
                  {themeMap[apiTheme] || apiTheme.toUpperCase()}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { id: 'salon', name: 'Bloom', label: 'Vibrant Floral / Beauty' },
                  { id: 'coach', name: 'Zenith', label: 'Strategic Corporate' },
                  { id: 'nurse', name: 'CarePoint', label: 'Wellness Preventive' },
                  { id: 'tutor', name: 'Apex', label: 'Academic & Tech' },
                  { id: 'consultant', name: 'Vanguard', label: 'Financial Sterling' }
                ].map(th => {
                  const isCurrent = apiTheme === th.id;
                  return (
                    <button
                      key={th.id}
                      onClick={() => handleThemeChange(th.id)}
                      className={`p-3 rounded-2xl border text-center flex flex-col justify-between items-center relative transition-all min-h-[90px] pointer-events-auto cursor-pointer ${
                        isCurrent 
                          ? 'border-indigo-600 dark:border-indigo-400 ring-2 ring-indigo-50/50 dark:ring-indigo-950/40 bg-indigo-55/15 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300' 
                          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:border-neutral-450 dark:hover:border-neutral-500 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      <span className="text-xs font-extrabold tracking-tight">{th.name}</span>
                      <span className="text-[9px] text-neutral-400 dark:text-neutral-450 mt-1 block leading-tight">{th.label}</span>
                      {isCurrent && (
                        <div className="absolute top-1.5 right-1.5 bg-indigo-600 text-white rounded-full p-0.5">
                          <Check className="w-2.5 h-2.5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preferred Business Currency Settings */}
            <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750/70 p-6 space-y-4 shadow-sm transition-colors duration-250">
              <div className="flex border-b dark:border-neutral-750 pb-2 justify-between items-center">
                <h4 className="text-sm font-bold text-neutral-950 dark:text-neutral-100">Business Target Currency</h4>
                <div className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border dark:border-emerald-900/40 font-extrabold px-2 py-0.5 rounded-md leading-none">
                  {apiCurrency} ({CURRENCY_SYMBOLS[apiCurrency] || '$'})
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-neutral-550 dark:text-neutral-400">Choose your customer-facing and back-office calculation currency. All services, earnings ledger balances, and payment forms will dynamically adapt.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-550 dark:text-neutral-450 mb-1">Select Currency</label>
                    <select
                      value={apiCurrency}
                      onChange={(e) => handleCurrencyChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-800 dark:text-neutral-100 font-bold focus:outline-none focus:border-neutral-600 dark:focus:border-neutral-450 transition-colors pointer-events-auto cursor-pointer text-xs"
                    >
                      <option value="GBP">GBP - British Pound (£)</option>
                      <option value="USD">USD - US Dollar ($)</option>
                      <option value="EUR">EUR - Euro (€)</option>
                      <option value="AED">AED - UAE Dirham (د.إ)</option>
                      <option value="CAD">CAD - Canadian Dollar ($)</option>
                      <option value="AUD">AUD - Australian Dollar ($)</option>
                      <option value="SGD">SGD - Singapore Dollar ($)</option>
                      <option value="ZAR">ZAR - South African Rand (R)</option>
                      <option value="NGN">NGN - Nigerian Naira (₦)</option>
                      <option value="INR">INR - Indian Rupee (₹)</option>
                      <option value="JPY">JPY - Japanese Yen (¥)</option>
                      <option value="CNY">CNY - Chinese Yuan (¥)</option>
                      <option value="NZD">NZD - New Zealand Dollar ($)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Block: Payments & Stripe settings */}
          <div className="space-y-6">
            
            {/* Stripe Bank Configuration */}
            <div className="bg-linear-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-6 border border-indigo-950 space-y-4 shadow-sm relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-center border-b border-indigo-800/60 pb-3">
                <h4 className="text-sm font-bold tracking-tight text-indigo-150 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-400" /> Stripe Connect Express
                </h4>
                {subscriber.stripe_connect_id ? (
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                    Linked
                  </span>
                ) : (
                  <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                    Action required
                  </span>
                )}
              </div>

              <div className="text-xs text-neutral-300 space-y-3 leading-relaxed">
                <p> Link your bank account safely through Stripe Express to credit client checkouts straight to your balance. Platform owner receives a 3% transaction fee.</p>
                
                {subscriber.stripe_connect_id ? (
                  <div className="bg-white/10 p-3 rounded-xl border border-white/10 space-y-1 font-mono text-[10px] break-all">
                    <span className="text-neutral-400 uppercase font-bold text-[9px] block">Connect ID</span>
                    <span className="text-emerald-300 font-bold">{subscriber.stripe_connect_id}</span>
                  </div>
                ) : (
                  <button
                    onClick={handleConnectStripe}
                    disabled={connectingStripe}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 font-bold text-xs font-sans text-neutral-900 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 pointer-events-auto cursor-pointer"
                  >
                    {connectingStripe ? 'Opening Portal...' : 'Connect your bank account'}
                  </button>
                )}
              </div>
            </div>

            {/* Earnings Statistics Summary */}
            <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750/70 p-6 space-y-4 shadow-xs transition-colors duration-250">
              <h4 className="text-sm font-bold text-neutral-950 dark:text-neutral-100 border-b dark:border-neutral-750 pb-2">Business Cash Earnings</h4>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-neutral-50 dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-750 text-center transition-colors">
                    <span className="text-[9px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">Today</span>
                    <p className="text-lg font-mono font-extrabold text-neutral-900 dark:text-neutral-100 mt-1">{formatPrice(earnings.today, apiCurrency)}</p>
                  </div>

                  <div className="p-3 bg-neutral-50 dark:bg-neutral-900 rounded-2xl border border-neutral-100 dark:border-neutral-750 text-center transition-colors">
                    <span className="text-[9px] uppercase font-bold text-neutral-400 dark:text-neutral-500 tracking-wider">This Week</span>
                    <p className="text-lg font-mono font-extrabold text-neutral-900 dark:text-neutral-100 mt-1">{formatPrice(earnings.week, apiCurrency)}</p>
                  </div>
                </div>

                <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl space-y-3 text-xs transition-colors">
                  <div className="flex justify-between items-center text-neutral-500 dark:text-neutral-400 font-medium">
                    <span>Total Volume Volume</span>
                    <span className="font-mono font-extrabold text-neutral-900 dark:text-neutral-100 font-semibold">{formatPrice(earnings.total, apiCurrency)}</span>
                  </div>

                  <div className="flex justify-between items-center text-neutral-500 dark:text-neutral-400 font-medium border-t border-dashed border-neutral-200 dark:border-neutral-750 pt-2 text-[10px]">
                    <span>SaaS Client Commission (3%)</span>
                    <span className="font-mono text-neutral-750 dark:text-neutral-400">- {formatPrice(earnings.fee_estimate, apiCurrency)}</span>
                  </div>

                  <div className="flex justify-between items-center border-t border-indigo-150 dark:border-indigo-900 pt-2 text-sm font-bold">
                    <span className="text-indigo-900 dark:text-indigo-300 font-black">Net Connect Bank Payouts</span>
                    <span className="font-mono text-emerald-750 dark:text-emerald-400 font-black">{formatPrice(earnings.payout_estimate, apiCurrency)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stripe Webhook Simulator Panel */}
            <div className="bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 space-y-4">
              <div className="border-b border-neutral-200 dark:border-neutral-800 pb-2">
                <h4 className="text-xs font-bold text-neutral-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  ⚡ Stripe sandbox webhook simulator
                </h4>
                <p className="text-[10px] text-neutral-500 mt-1">Simulate Stripe webhook deauthorization and subscription failure events to check dashboard banner alerts.</p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={simulatingWebhook}
                  onClick={() => triggerWebhookSimulation("invoice.payment_failed")}
                  className="w-full text-left p-3 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200 hover:border-neutral-350 hover:bg-neutral-50 dark:border-neutral-750 dark:hover:bg-neutral-750 text-xs text-neutral-700 dark:text-neutral-300 font-bold transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>Invoice Payment Failed (Set Past Due)</span>
                  <span className="text-[9px] bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold px-2 py-0.5 rounded uppercase tracking-wider">Run Test</span>
                </button>

                <button
                  type="button"
                  disabled={simulatingWebhook}
                  onClick={() => triggerWebhookSimulation("customer.subscription.deleted")}
                  className="w-full text-left p-3 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200 hover:border-neutral-350 hover:bg-neutral-50 dark:border-neutral-750 dark:hover:bg-neutral-750 text-xs text-neutral-700 dark:text-neutral-300 font-bold transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>Subscription Canceled (Disable Portal)</span>
                  <span className="text-[9px] bg-rose-100 dark:bg-rose-955/40 text-rose-700 dark:text-rose-300 font-bold px-2 py-0.5 rounded uppercase tracking-wider">Run Test</span>
                </button>

                <button
                  type="button"
                  disabled={simulatingWebhook}
                  onClick={() => triggerWebhookSimulation("account.application.deauthorized")}
                  className="w-full text-left p-3 rounded-2xl bg-white dark:bg-neutral-800/80 border border-neutral-200 hover:border-neutral-350 hover:bg-neutral-50 dark:border-neutral-750 dark:hover:bg-neutral-750 text-xs text-neutral-700 dark:text-neutral-300 font-bold transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>Connect Deauthorized (Clear Bank ID)</span>
                  <span className="text-[9px] bg-slate-100 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 font-bold px-2 py-0.5 rounded uppercase tracking-wider">Run Test</span>
                </button>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => triggerWebhookSimulation("reset_status")}
                  className="px-3 py-1.5 bg-indigo-55/10 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 text-[10px] font-extrabold rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-150 transition-all cursor-pointer"
                >
                  Reset Status to Active
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ==========================================
          TAB 4: MY BOOKINGS LIST LEDGER
          ========================================== */}
      {activeTab === 'bookings' && (
        <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750/70 p-6 space-y-6 shadow-sm transition-colors duration-250 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b dark:border-neutral-750 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-neutral-900 dark:text-white">Customer Appoints Ledger</h3>
              <p className="text-xs text-neutral-500 mt-0.5">Secure history repository of client self-checkout sessions.</p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wide bg-neutral-100 dark:bg-neutral-850 px-2.5 py-1 rounded-lg text-neutral-500 border dark:border-neutral-700">
                Total Booked: {bookings.length} sessions
              </span>
            </div>
          </div>

          {bookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
              <div className="p-4 bg-indigo-50 dark:bg-neutral-800 rounded-full text-indigo-500 dark:text-indigo-400">
                <Calendar className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-neutral-900 dark:text-white">No bookings logged yet</h4>
                <p className="text-xs text-neutral-450 mt-1 max-w-sm">Share your booking URL link in social profiles and marketing widgets to allow client self-reservations or simulate bookings below!</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full border-collapse text-left text-xs font-semibold">
                <thead>
                  <tr className="border-b border-neutral-100 dark:border-neutral-750 text-neutral-400 uppercase tracking-widest text-[9px]">
                    <th className="py-3 px-4">Customer Info</th>
                    <th className="py-3 px-4">Assigned Specialist</th>
                    <th className="py-3 px-4">Service Product</th>
                    <th className="py-3 px-4">Session Date/Time</th>
                    <th className="py-3 px-4">Net Price</th>
                    <th className="py-3 px-4 text-right">Stripe Charge Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-750 text-neutral-700 dark:text-neutral-350 font-medium">
                  {bookings.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-neutral-900 dark:text-white">{b.customer_name || "Guest Patron"}</div>
                        <div className="text-[10px] text-neutral-500">{b.customer_email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-indigo-600 dark:text-indigo-400">{b.staffName}</td>
                      <td className="py-3.5 px-4">{b.serviceName}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono bg-neutral-100 dark:bg-neutral-800 text-neutral-850 dark:text-neutral-300 px-2 py-0.5 rounded-md text-[10px]">
                          {b.datetime}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-neutral-900 dark:text-white">{formatPrice(Number(b.amount_paid), apiCurrency)}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-[10px] text-neutral-400">{b.stripe_payment_id || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          MODALS LEDGER FOR STRIPE CONNECT ONBOARDING
          ========================================== */}
      {showStripeWizard && (
        <div className="fixed inset-0 bg-neutral-900/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-neutral-850 rounded-3xl border-2 border-emerald-500/30 p-8 max-w-md w-full space-y-6 shadow-2xl animate-fadeIn transition-colors text-xs font-semibold">
            {/* Header */}
            <div className="flex justify-between items-center border-b dark:border-neutral-700 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">💳</span>
                <div>
                  <h4 className="text-md font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50">
                    Stripe Connect Express
                  </h4>
                  <p className="text-[10px] text-neutral-550 dark:text-neutral-400">Onboarding & Setup Wizard</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-550/10 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] uppercase font-bold tracking-wider">
                Step {wizardStep} / 3
              </span>
            </div>

            {/* Progress line */}
            <div className="w-full bg-neutral-150 dark:bg-neutral-750 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300" 
                style={{ width: `${(wizardStep / 3) * 100}%` }}
              ></div>
            </div>

            {/* Error banner */}
            {wizardError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 text-rose-700 dark:text-rose-300">
                {wizardError}
              </div>
            )}

            {/* STEP 1: Account setup */}
            {wizardStep === 1 && (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-indigo-50/20 dark:bg-indigo-950/15 border border-indigo-150 dark:border-indigo-900/35 leading-relaxed text-neutral-600 dark:text-neutral-300">
                  <span className="font-extrabold text-indigo-700 dark:text-indigo-400 text-[10px] block uppercase tracking-wider mb-0.5">3% Booking Fee Acknowledgment</span>
                  By linking your bank account through Stripe Express, clients can checkout using credit or debit cards. The Evergreen platform automatically retains a <b className="text-neutral-900 dark:text-white">3% commission</b> of every booking.
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-neutral-400 mb-1 font-bold">Country of Operation</label>
                    <select
                      value={wizardCountry}
                      onChange={e => setWizardCountry(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all font-mono"
                    >
                      <option value="GB">United Kingdom (GB)</option>
                      <option value="US">United States (US)</option>
                      <option value="CA">Canada (CA)</option>
                      <option value="IE">Ireland (IE)</option>
                      <option value="EU">European Union (EU)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-400 mb-1 font-bold">Billing Currency</label>
                    <span className="block px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-750 dark:bg-neutral-800 dark:text-neutral-100 font-bold font-mono">
                      {apiCurrency.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1 font-bold">Legal Representative Name</label>
                  <input
                    type="text"
                    required
                    value={wizardOwnerName}
                    onChange={e => setWizardOwnerName(e.target.value)}
                    placeholder="e.g. Emily Watson"
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1 font-bold">Representative Email Address</label>
                  <input
                    type="email"
                    required
                    value={wizardEmail}
                    onChange={e => setWizardEmail(e.target.value)}
                    placeholder="e.g. emily@scheduler.com"
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all font-mono"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t dark:border-neutral-700">
                  <button
                    type="button"
                    onClick={() => setShowStripeWizard(false)}
                    className="w-1/2 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-all font-bold pointer-events-auto"
                  >
                    Cancel Setup
                  </button>
                  <button
                    type="button"
                    disabled={!wizardOwnerName || !wizardEmail}
                    onClick={() => setWizardStep(2)}
                    className="w-1/2 py-2.5 rounded-xl bg-emerald-555 text-neutral-900 hover:bg-emerald-600 font-bold transition-all disabled:opacity-50 pointer-events-auto"
                  >
                    Continue to Bank
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Bank credentials */}
            {wizardStep === 2 && (
              <div className="space-y-4">
                <p className="text-neutral-600 dark:text-neutral-350 leading-relaxed text-[11px]">
                  Provide the checking account details where customer card balances will be paid out daily.
                </p>

                <div>
                  <label className="block text-neutral-400 mb-1 font-bold">Bank Name / Institution</label>
                  <input
                    type="text"
                    required
                    value={wizardBankName}
                    onChange={e => setWizardBankName(e.target.value)}
                    placeholder="e.g. Barclays Bank PLC"
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all"
                  />
                </div>

                {wizardCountry === 'GB' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-neutral-400 mb-1 font-bold">Sort Code (6-Digit)</label>
                      <input
                        type="text"
                        required
                        maxLength={8}
                        value={wizardSortCode}
                        onChange={e => setWizardSortCode(e.target.value)}
                        placeholder="20-45-85"
                        className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1 font-bold">Account Number (8-Digit)</label>
                      <input
                        type="text"
                        required
                        maxLength={8}
                        value={wizardAccountNum}
                        onChange={e => setWizardAccountNum(e.target.value)}
                        placeholder="78105524"
                        className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all font-mono font-bold"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-neutral-400 mb-1 font-bold">Routing Number</label>
                      <input
                        type="text"
                        required
                        value={wizardRoutingNum}
                        onChange={e => setWizardRoutingNum(e.target.value)}
                        placeholder="111000025"
                        className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1 font-bold">Account Number</label>
                      <input
                        type="text"
                        required
                        value={wizardAccountNum}
                        onChange={e => setWizardAccountNum(e.target.value)}
                        placeholder="78105524"
                        className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all font-mono"
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t dark:border-neutral-700">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="w-1/2 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-all font-bold pointer-events-auto"
                  >
                    Go Back
                  </button>
                  <button
                    type="button"
                    disabled={!wizardBankName || !wizardAccountNum}
                    onClick={() => setWizardStep(3)}
                    className="w-1/2 py-2.5 rounded-xl bg-emerald-555 text-neutral-900 hover:bg-emerald-600 font-bold transition-all disabled:opacity-50 pointer-events-auto"
                  >
                    Continue to SMS
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Security lookup Verification code */}
            {wizardStep === 3 && (
              <div className="space-y-4">
                <p className="text-neutral-600 dark:text-neutral-350 leading-relaxed text-[11px]">
                  Stripe has dispatched a mock security authorization code to your phone to securely authorize this individual.
                </p>

                <div className="p-3 bg-neutral-50 dark:bg-neutral-900 border dark:border-neutral-850 rounded-xl space-y-1">
                  <span className="text-[10px] text-neutral-450 block uppercase tracking-wider font-extrabold">Simulated OTP Hint</span>
                  <span className="text-emerald-500 font-extrabold font-mono text-xs">Enter verification code: 853012</span>
                </div>

                <div>
                  <label className="block text-neutral-400 mb-1 font-bold">6-Digit Verification Code</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={wizardOTP}
                    onChange={e => setWizardOTP(e.target.value)}
                    placeholder="853012"
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-750 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none transition-all font-mono font-bold tracking-widest text-center text-md"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t dark:border-neutral-700">
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className="w-1/2 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 transition-all font-bold pointer-events-auto"
                  >
                    Go Back
                  </button>
                  <button
                    type="button"
                    disabled={wizardOTP !== '853012' || isWizardSubmitting}
                    onClick={handleCompleteStripeOnboard}
                    className="w-1/2 py-2.5 rounded-xl bg-emerald-555 hover:bg-emerald-600 text-neutral-900 font-extrabold transition-all disabled:opacity-50 pointer-events-auto flex items-center justify-center gap-1"
                  >
                    {isWizardSubmitting ? 'Linking...' : 'Submit & Link'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          MODALS LEDGER FOR SERVICES
          ========================================== */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750 p-6 max-w-sm w-full space-y-4 shadow-xl animate-fadeIn transition-colors">
            <h4 className="text-md font-bold text-neutral-950 dark:text-neutral-100 border-b dark:border-neutral-700 pb-2">
              {editingService ? 'Modify Service Ledger' : 'Create New Service Product'}
            </h4>
            <form onSubmit={handleSaveService} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Service Label Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Therapeutic Sports Session"
                  value={srvName}
                  onChange={e => setSrvName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-600 dark:focus:border-neutral-400 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    required
                    min={5}
                    value={srvDuration}
                    onChange={e => setSrvDuration(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 font-mono focus:outline-none focus:border-neutral-600 dark:focus:border-neutral-450 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Price ({CURRENCY_SYMBOLS[apiCurrency] || apiCurrency})</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={srvPrice}
                    onChange={e => setSrvPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 font-mono font-bold text-neutral-800 dark:text-neutral-200 focus:outline-none focus:border-neutral-600 dark:focus:border-neutral-450 transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3 justify-end border-t border-neutral-100 dark:border-neutral-700">
                <button
                  type="button"
                  onClick={() => setIsServiceModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 dark:border-neutral-700 rounded-xl text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-850 transition-all pointer-events-auto cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-xs pointer-events-auto cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODALS LEDGER FOR STAFF
          ========================================== */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-neutral-850 rounded-3xl border border-sky-100 dark:border-neutral-750 p-6 max-w-sm w-full space-y-4 shadow-xl animate-fadeIn transition-colors">
            <h4 className="text-md font-bold text-neutral-950 dark:text-neutral-100 border-b dark:border-neutral-700 pb-2">
              {editingStaff ? 'Modify Staff Profile' : 'Register Specialist Member'}
            </h4>
            <form onSubmit={handleSaveStaff} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Full Provider Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Emily Jenkins"
                  value={staffName}
                  onChange={e => setStaffName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-600 dark:focus:border-neutral-400 transition-colors"
                />
              </div>

              <div>
                <label className="block text-neutral-600 dark:text-neutral-400 mb-1">Role / Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Masseuse"
                  value={staffTitle}
                  onChange={e => setStaffTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-600 dark:focus:border-neutral-400 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase font-bold text-neutral-500 dark:text-neutral-450">Delivered Services (Select checkboxes)</label>
                <div className="max-h-[140px] overflow-y-auto pr-1 space-y-1 border border-neutral-150 dark:border-neutral-700 dark:bg-neutral-900 p-2.5 rounded-xl transition-colors">
                  {services.map(srv => {
                    const isChecked = staffServiceIds.includes(srv.id);
                    return (
                      <label 
                        key={srv.id} 
                        className={`flex items-center gap-2 p-1.5 rounded-lg text-xs cursor-pointer select-none border transition-all ${
                          isChecked 
                            ? 'border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/10 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 font-bold' 
                            : 'border-transparent text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleStaffServiceId(srv.id)}
                          className="accent-indigo-600"
                        />
                        <span className="truncate">{srv.name} ({formatPrice(srv.price, apiCurrency)})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-3 justify-end border-t border-neutral-100 dark:border-neutral-700 font-bold">
                <button
                  type="button"
                  onClick={() => setIsStaffModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 dark:border-neutral-700 rounded-xl text-neutral-750 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-850 transition-all pointer-events-auto cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-xs pointer-events-auto cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
