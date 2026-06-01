import React, { useState, useEffect } from 'react';
import { 
  INDUSTRIES, 
  INITIAL_APPOINTMENTS, 
  INITIAL_REMINDER_TEMPLATES 
} from './constants';
import { Appointment, Payment, ReminderLog, IndustryType } from './types';
import ClientBooking from './components/ClientBooking';
import ProviderDashboard from './components/ProviderDashboard';
import SubscriberSignup from './components/SubscriberSignup';
import SubscriberDashboard from './components/SubscriberDashboard';
import TenantBooking from './components/TenantBooking';
import SaaSLandingPage from './components/SaaSLandingPage';
import { compileTemplate, formatDate, formatTime } from './utils';
import { 
  Building, 
  ArrowRight, 
  Lock, 
  Sparkles, 
  Users, 
  CreditCard, 
  Layers, 
  CheckCircle2, 
  Calendar, 
  LogIn,
  Facebook,
  Chrome,
  Apple,
  Mail,
  User,
  Phone,
  Loader2
} from 'lucide-react';

export function getClientSubdomain(): string | null {
  const hostname = window.location.hostname.toLowerCase();
  if (
    hostname === 'localhost' || 
    hostname === '127.0.0.1' || 
    hostname === '0.0.0.0' || 
    hostname.includes('run.app') || 
    hostname.includes('web.app') || 
    hostname.includes('aistudio') ||
    hostname.includes('google') ||
    hostname.includes('railway') ||
    hostname.includes('render') ||
    hostname.includes('vercel') ||
    hostname.includes('netlify') ||
    hostname.includes('github.io')
  ) {
    return null;
  }
  const parts = hostname.split('.');
  if (parts.length > 2) {
    const sub = parts[0];
    if (sub === 'www' || sub === 'app' || sub === 'admin' || sub === 'saas' || sub === 'portal' || sub === 'bookings') {
      return null;
    }
    return sub;
  }
  return null;
}

export default function App() {
  // --- Dark Mode State Locked Permanent ---
  useEffect(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('saas_dark_mode', 'true');
  }, []);

  // --- Client Routing & Authentication State ---
  const [route, setRoute] = useState(() => {
    if (window.location.pathname.startsWith('/book/')) {
      return window.location.pathname;
    }
    const subdomain = getClientSubdomain();
    if (subdomain) {
      return `/book/${subdomain}`;
    }
    return window.location.pathname;
  });
  const [tenantToken, setTenantToken] = useState<string | null>(() => localStorage.getItem('saas_subscriber_token'));
  const [tenantSub, setTenantSub] = useState<any | null>(() => {
    const saved = localStorage.getItem('saas_subscriber_data');
    return saved ? JSON.parse(saved) : null;
  });

  // Login form views
  const [showLogin, setShowLogin] = useState(false);
  const [loginRole, setLoginRole] = useState<'business' | 'client'>('business');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Client / Customer credentials
  const [customerUser, setCustomerUser] = useState<{name: string, email: string, phone: string} | null>(() => {
    const saved = localStorage.getItem('saas_client_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Registration States
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [regName, setRegName] = useState('');
  const [regBusinessName, setRegBusinessName] = useState('');
  const [regOwnerName, setRegOwnerName] = useState('');
  const [regPhone, setRegPhone] = useState('');

  // --- Original Booking App Configurations (Evergreen Hub Sandbox Mode) ---
  const [activeIndustryId, setActiveIndustryId] = useState<IndustryType>(() => {
    const saved = localStorage.getItem('saas_active_industry_id');
    return (saved as IndustryType) || 'salon';
  });

  const [viewMode, setViewMode] = useState<'client' | 'provider' | 'none'>(() => {
    // If we're on SaaS pages, set viewMode to 'none' to prevent overlapping renders, or default to client
    const saved = localStorage.getItem('saas_view_mode');
    return (saved as 'client' | 'provider' | 'none') || 'none';
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('saas_appointments');
    return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem('saas_payments');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'pay-initial-1',
        appointmentId: 'appt-1',
        clientName: 'Julianne Vance',
        serviceName: 'Signature Cut & Balayage Styling',
        amount: 165,
        status: 'succeeded',
        date: '2026-05-28',
        cardBrand: 'visa',
        cardLast4: '2901'
      }
    ];
  });

  const [reminderTemplates, setReminderTemplates] = useState(() => {
    const saved = localStorage.getItem('saas_reminder_templates');
    return saved ? JSON.parse(saved) : INITIAL_REMINDER_TEMPLATES;
  });

  const [reminderLogs, setReminderLogs] = useState<ReminderLog[]>(() => {
    const saved = localStorage.getItem('saas_reminder_logs');
    return saved ? JSON.parse(saved) : [];
  });

  // Check subscriber auth status on load
  useEffect(() => {
    if (tenantToken) {
      fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${tenantToken}` }
      })
      .then(res => {
        if (!res.ok) throw new Error("Stale session token.");
        return res.json();
      })
      .then(data => {
        setTenantSub(data.subscriber);
        localStorage.setItem('saas_subscriber_data', JSON.stringify(data.subscriber));
      })
      .catch(() => {
        handleLogoutAction();
      });
    }
  }, [tenantToken]);

  // Handle URL history triggers securely
  useEffect(() => {
    const handleLocationChange = () => {
      setRoute(window.location.pathname);
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  // Synchronically capture OAuth tokens from URL query parameters upon redirection
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('token');
    if (oauthToken) {
      setTenantToken(oauthToken);
      localStorage.setItem('saas_subscriber_token', oauthToken);
      
      fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${oauthToken}` }
      })
      .then(res => {
        if (!res.ok) throw new Error("Stale oauth token.");
        return res.json();
      })
      .then(data => {
        if (data.subscriber) {
          setTenantSub(data.subscriber);
          localStorage.setItem('saas_subscriber_data', JSON.stringify(data.subscriber));
        }
        // Keep active path pristine but clear queries
        window.history.replaceState({}, document.title, window.location.pathname);
      })
      .catch(err => {
        console.error("OAuth session token failed verification:", err);
      });
    }
  }, [route]);

  // Route middleware for protecting "/dashboard" and "/subscriber/dashboard"
  useEffect(() => {
    if (route === '/dashboard' || route === '/subscriber/dashboard') {
      const storedToken = localStorage.getItem('saas_subscriber_token');
      if (!storedToken && !tenantToken) {
        navigateTo('/auth');
      }
    }
  }, [route, tenantToken, tenantSub]);

  // Sync state helpers
  useEffect(() => {
    localStorage.setItem('saas_active_industry_id', activeIndustryId);
  }, [activeIndustryId]);

  useEffect(() => {
    localStorage.setItem('saas_view_mode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem('saas_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('saas_payments', JSON.stringify(payments));
  }, [payments]);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setRoute(path);
  };

  // Auth Operations
  const handleOnboardingSuccess = (subscriber: any, token: string) => {
    setTenantToken(token);
    setTenantSub(subscriber);
    localStorage.setItem('saas_subscriber_token', token);
    localStorage.setItem('saas_subscriber_data', JSON.stringify(subscriber));
    navigateTo('/dashboard');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (isRegisterMode) {
      // REGISTRATION SIGN-UP FLOW
      if (loginRole === 'business') {
        if (!regBusinessName || !regOwnerName || !loginEmail || !loginPassword) {
          setLoginError("Please fill in all the required business details.");
          return;
        }
        try {
          const payload = {
            subscriber: {
              business_name: regBusinessName,
              owner_name: regOwnerName,
              email: loginEmail,
              password: loginPassword,
              plan: 'starter',
              theme: 'salon',
            },
            services: [
              { name: 'Initial Wellness Assessment', duration_mins: 45, price: 75 }
            ],
            staff: [
              { name: regOwnerName, title: 'Owner & Specialist', serviceIndices: [0] }
            ]
          };

          const res = await fetch('/api/auth/onboarding', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Failed to create your business account.");
          }
          setTenantToken(data.token);
          setTenantSub(data.subscriber);
          localStorage.setItem('saas_subscriber_token', data.token);
          localStorage.setItem('saas_subscriber_data', JSON.stringify(data.subscriber));
          setShowLogin(false);
          setIsRegisterMode(false);
          navigateTo('/dashboard');
        } catch (err: any) {
          setLoginError(err.message || "Business registration failed.");
        }
      } else {
        // Customer Registration
        if (!regName || !loginEmail || !loginPassword) {
          setLoginError("Name, email and password are required for customer account creation.");
          return;
        }
        try {
          const res = await fetch('/api/auth/customer/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: regName,
              email: loginEmail,
              password: loginPassword,
              phone: regPhone
            })
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Email may already be registered. Try a different email.");
          }
          setCustomerUser(data.customer);
          localStorage.setItem('saas_client_user', JSON.stringify(data.customer));
          setShowLogin(false);
          setIsRegisterMode(false);
        } catch (err: any) {
          setLoginError(err.message || "Customer registration failed.");
        }
      }
    } else {
      // STANDARD SIGN-IN FLOW (Requires a registered account now!)
      if (loginRole === 'business') {
        try {
          const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: loginEmail, password: loginPassword })
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Login credentials unauthorized. Use owner@bloom.com / password123, or register a new business account first!");
          }
          setTenantToken(data.token);
          setTenantSub(data.subscriber);
          localStorage.setItem('saas_subscriber_token', data.token);
          localStorage.setItem('saas_subscriber_data', JSON.stringify(data.subscriber));
          setShowLogin(false);
          navigateTo('/dashboard');
        } catch (err: any) {
          setLoginError(err.message || "Credential verification failed.");
        }
      } else {
        // Customer login against backend database!
        try {
          const res = await fetch('/api/auth/customer/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: loginEmail, password: loginPassword })
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Customer credentials unauthorized. Use guest@gmail.com / client123, or create a customer account first!");
          }
          setCustomerUser(data.customer);
          localStorage.setItem('saas_client_user', JSON.stringify(data.customer));
          setShowLogin(false);
        } catch (err: any) {
          setLoginError(err.message || "Customer email or password incorrect.");
        }
      }
    }
  };

  const handleSocialLogin = async (platform: 'google' | 'facebook' | 'apple') => {
    setLoginError(null);
    if (loginRole === 'business') {
      let targetEmail = 'owner@bloom.com';
      if (activeIndustryId === 'coach') {
        targetEmail = 'marcus@zenith.com';
      } else if (activeIndustryId === 'nurse') {
        targetEmail = 'owner@carepoint.com';
      } else if (activeIndustryId === 'tutor') {
        targetEmail = 'owner@zenithtutor.com';
      }
      
      // Point browser to the secure OAuth callback endpoint in backend!
      window.location.href = `/api/auth/callback?code=oauth_code_${platform}_${Math.random().toString(36).substr(2, 6)}&email=${encodeURIComponent(targetEmail)}`;
    } else {
      let customerName = 'Julianne Vance';
      let customerEmail = 'guest@gmail.com';
      if (platform === 'facebook') {
        customerName = 'Jordan Apex';
        customerEmail = 'jordan@apex.com';
      } else if (platform === 'apple') {
        customerName = 'Elena Vance';
        customerEmail = 'elena@vance.com';
      }
      const dummyCustomer = {
        name: customerName,
        email: customerEmail,
        phone: '+44 7911 ' + Math.floor(100000 + Math.random() * 900000)
      };
      // For sandbox experience, let's also register this customer on the backend silently if it doesn't exist
      fetch('/api/auth/customer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: dummyCustomer.name,
          email: dummyCustomer.email,
          password: 'socialMock123!',
          phone: dummyCustomer.phone
        })
      }).catch(err => console.log('Silently handled existing customer registration for OAuth demo'));

      setCustomerUser(dummyCustomer);
      localStorage.setItem('saas_client_user', JSON.stringify(dummyCustomer));
      setShowLogin(false);
      // DO NOT force viewMode back to client. Keep their current screen/layout flow as requested!
    }
  };

  const handleLogoutAction = () => {
    setTenantToken(null);
    setTenantSub(null);
    setCustomerUser(null);
    localStorage.removeItem('saas_subscriber_token');
    localStorage.removeItem('saas_subscriber_data');
    localStorage.removeItem('saas_client_user');
    navigateTo('/');
  };

  // Preset Evergreen Handler mapping
  const currentBusiness = INDUSTRIES.find(ind => ind.id === activeIndustryId) || INDUSTRIES[0];

  const handleAddAppointment = (appt: Appointment) => {
    setAppointments(prev => [appt, ...prev]);
    const activeTemplate = reminderTemplates.find(t => t.trigger === 'instant');
    if (activeTemplate) {
      const service = currentBusiness.services.find(s => s.id === appt.serviceId) || currentBusiness.services[0];
      const provider = currentBusiness.staff.find(st => st.id === appt.staffId) || currentBusiness.staff[0];
      const compiled = compileTemplate(activeTemplate.body, {
        client_name: appt.clientName,
        provider_name: provider.name,
        business_name: currentBusiness.name,
        service_name: service.name,
        date: formatDate(appt.dateStr),
        time: formatTime(appt.timeSlot),
        payment_status: appt.paid ? `Paid (£${appt.pricePaid})` : 'Pending'
      });
      const newLog: ReminderLog = {
        id: 'log-auto-' + Math.random().toString(36).substr(2, 9),
        appointmentId: appt.id,
        clientName: appt.clientName,
        clientContact: activeTemplate.channel === 'email' ? appt.clientEmail : appt.clientPhone,
        channel: activeTemplate.channel,
        timing: 'instant',
        status: 'sent',
        sentAt: new Date().toISOString(),
        content: compiled
      };
      setReminderLogs(prev => [newLog, ...prev]);
    }
  };

  // Render check for specific slug paths: e.g. /book/some-slug or /book/some-slug/confirm
  const isBookSlugRoute = route.startsWith('/book/');
  const currentBookSlug = isBookSlugRoute 
    ? route.split('/confirm')[0].split('/book/')[1] 
    : null;

  return (
    <div className="min-h-screen bg-[#030712] text-neutral-100 flex flex-col font-sans antialiased">
      
      {/* ==========================================
          DYNAMIC HEADER BAR
          ========================================== */}
      <header className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-sky-100 dark:border-neutral-800 sticky top-0 z-50 shadow-xs transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-4">
          
          <button 
            onClick={() => navigateTo('/')}
            className="flex items-center gap-3 font-sans text-left focus:outline-none pointer-events-auto"
          >
            <span className="text-xl">📅</span>
            <div>
              <span className="text-sm font-black text-neutral-900 dark:text-neutral-100 leading-tight block">Evergreen Scheduling Hub</span>
              <span className="text-[9px] uppercase font-bold tracking-widest text-blue-500 block mt-0.5">Beautiful bookings. Zero friction.</span>
            </div>
          </button>

          {/* Right actions container */}
          <div className="flex items-center gap-4 flex-wrap justify-center md:justify-end">
            {/* Contextual navigation blocks based on the active path */}
            {!isBookSlugRoute && route !== '/subscriber/signup' && route !== '/subscriber/dashboard' && route !== '/auth' && route !== '/auth/callback' && route !== '/dashboard' && (
              <div className="flex items-center gap-4 flex-wrap justify-center">
                {viewMode !== 'none' ? (
                  <>
                    <div className="flex flex-wrap items-center justify-center gap-1 bg-sky-50 dark:bg-neutral-800 p-1 rounded-2xl border border-sky-100 dark:border-neutral-700 max-w-none">
                      {INDUSTRIES.map((ind) => {
                        const demoLabels: Record<string, string> = {
                          salon: 'Bloom Demo',
                          coach: 'Apex Demo',
                          nurse: 'CarePoint Demo',
                          tutor: 'Zenith Demo',
                          consultant: 'Vanguard Demo'
                        };
                        return (
                          <button
                            key={ind.id}
                            onClick={() => {
                              setActiveIndustryId(ind.id);
                              setViewMode('client');
                            }}
                            className={`px-3 py-1.5 rounded-xl font-bold text-[10.5px] tracking-wide transition-all whitespace-nowrap pointer-events-auto ${
                              activeIndustryId === ind.id && viewMode !== 'none'
                                ? 'bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-xs font-black scale-102'
                                : 'text-slate-400 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                            }`}
                          >
                            {demoLabels[ind.id] || `${ind.name.split(' ')[0]} Demo`}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex bg-slate-100/50 dark:bg-neutral-800 p-1 rounded-xl border border-neutral-200 dark:border-neutral-700">
                      <button
                        onClick={() => setViewMode('client')}
                        className={`px-3 py-1 rounded-lg font-bold text-[10px] tracking-wide transition-all duration-200 pointer-events-auto ${
                          viewMode === 'client' ? 'bg-white dark:bg-neutral-700 text-indigo-600 dark:text-neutral-100 shadow-3xs' : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        User View
                      </button>
                      <button
                        onClick={() => setViewMode('provider')}
                        className={`px-3 py-1 rounded-lg font-bold text-[10px] tracking-wide transition-all duration-250 pointer-events-auto ${
                          viewMode === 'provider' ? 'bg-white dark:bg-neutral-700 text-indigo-600 dark:text-neutral-100 shadow-3xs' : 'text-neutral-500 dark:text-neutral-400'
                        }`}
                      >
                        Provider View
                      </button>
                      <button
                        onClick={() => setViewMode('none')}
                        className="px-3 py-1 text-[10px] font-bold text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 pointer-events-auto"
                      >
                        Close Demo
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setViewMode('client');
                      setActiveIndustryId('salon');
                    }}
                    className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-bold transition-all pointer-events-auto"
                  >
                    Explore Showcase Demo Hub
                  </button>
                )}

                {tenantToken ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigateTo('/dashboard')}
                      className="px-4 py-2 bg-[#3b82f6] text-white rounded-xl font-bold text-xs hover:bg-[#2563eb] shadow-xs flex items-center gap-1.5 pointer-events-auto transition-all"
                    >
                      <Building className="w-3.5 h-3.5" /> Dashboard
                    </button>
                    <button
                      onClick={handleLogoutAction}
                      className="px-3 py-2 border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 rounded-xl font-bold text-xs pointer-events-auto transition-all"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : customerUser ? (
                  <div className="flex items-center gap-2">
                    <span className="px-3.5 py-2 bg-[#0a1628] border border-[#3b82f6]/40 text-xs font-bold text-[#3b82f6] rounded-xl flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#3b82f6] animate-pulse"></span>
                      Logged in: <strong className="text-white">{customerUser.name}</strong>
                    </span>
                    <button
                      onClick={handleLogoutAction}
                      className="px-3 py-2 border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 rounded-xl font-bold text-xs pointer-events-auto transition-all"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setIsRegisterMode(false); navigateTo('/auth'); }}
                    className="px-4 py-2 border border-[#3b82f6]/40 hover:border-[#3b82f6] bg-[#0a1628] text-white rounded-xl font-bold text-xs hover:bg-[#112240] flex items-center gap-1.5 pointer-events-auto transition-all"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#3b82f6]" /> Sign In / Log In
                  </button>
                )}
              </div>
            )}

            {/* Dashboard Back arrow helper */}
            {(route === '/subscriber/signup' || route === '/subscriber/dashboard' || route === '/auth' || route === '/auth/callback' || route === '/dashboard') && (
              <button
                onClick={() => navigateTo('/')}
                className="px-4.5 py-1.5 border border-neutral-250 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 rounded-xl font-bold text-xs hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all pointer-events-auto"
              >
                ← Back to SaaS Showcase home
              </button>
            )}

            {/* Dark Mode Permanently Active */}
          </div>

        </div>
      </header>

      {/* ==========================================
          MAIN PAGES INGRESS VIEWPORTS
          ========================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto py-8">

        {/* 1. PUBLIC CONNECTED BOOKING BRAND RUNTIME */}
        {isBookSlugRoute && currentBookSlug ? (
          <TenantBooking 
            slug={currentBookSlug} 
            onGoBackHome={() => navigateTo('/')}
          />
        ) : route === '/auth/callback' ? (
          /* 1. SECURE AUTHORIZATION HOOK CALLBACK */
          <div className="max-w-md mx-auto my-20 p-10 text-center bg-[#0a1628] border border-[#3b82f6]/40 rounded-3xl shadow-xl space-y-6">
            <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
            <h3 className="text-xl font-extrabold text-white tracking-tight">Callback Authorization</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Verifying secure single-sign-on credentials. You will be redirected to your dashboard momentarily...
            </p>
          </div>
        ) : route === '/auth' ? (
          /* 2. STANDALONE SECURE GATEWAY FOR BUSINESS OWNER SIGNUP & SIGN IN */
          <div className="max-w-md mx-auto my-12 bg-[#0a1628] rounded-3xl border border-[#3b82f6]/40 p-10 space-y-8 shadow-[0_4px_30px_rgba(59,130,246,0.15)] text-neutral-150 transition-all duration-300 animate-fade-in">
            {/* Header */}
            <div className="text-center space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-widest px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 font-bold">
                Secure Partner Entry
              </span>
              <h2 className="text-3xl font-black text-white tracking-tight pt-1">Evergreen Hub</h2>
              <p className="text-xs text-neutral-400">Manage and automate your reservation schedules</p>
            </div>

            {/* Segmented Options: Sign In vs Sign Up */}
            <div className="grid grid-cols-2 p-1 bg-[#030712] border border-[#3b82f6]/20 rounded-2xl">
              <button
                type="button"
                onClick={() => { setIsRegisterMode(false); setLoginError(null); }}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs transition-all pointer-events-auto cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  !isRegisterMode
                    ? 'bg-[#3b82f6] text-white shadow-md font-black'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="text-[12px]">💼 Sign In</span>
                <span className="text-[9px] opacity-80 font-normal">Provider Portal</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsRegisterMode(true); setLoginError(null); }}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs transition-all pointer-events-auto cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isRegisterMode
                    ? 'bg-[#3b82f6] text-white shadow-md font-black'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="text-[12px]">🚀 Sign Up</span>
                <span className="text-[9px] opacity-80 font-normal">Create Business</span>
              </button>
            </div>

            {/* Content Switch */}
            {isRegisterMode ? (
              <SubscriberSignup 
                onSuccess={handleOnboardingSuccess}
                onGoBack={() => setIsRegisterMode(false)}
              />
            ) : (
              <div className="space-y-6">
                {/* Social Login buttons */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('google')}
                    className="w-full py-3 px-4 bg-[#030712] border border-white/10 hover:border-[#3b82f6]/50 rounded-xl text-xs font-bold text-white transition-all pointer-events-auto cursor-pointer flex items-center justify-center gap-2.5 shadow-sm hover:scale-101"
                  >
                    <Chrome className="w-4 h-4 text-rose-500 fill-rose-500/10" />
                    <span>Continue with Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialLogin('facebook')}
                    className="w-full py-3 px-4 bg-[#030712] border border-white/10 hover:border-[#3b82f6]/50 rounded-xl text-xs font-bold text-white transition-all pointer-events-auto cursor-pointer flex items-center justify-center gap-2.5 shadow-sm hover:scale-101"
                  >
                    <Facebook className="w-4 h-4 text-[#1877f2] fill-[#1877f2]/10" />
                    <span>Continue with Facebook</span>
                  </button>
                </div>

                {/* Separator line */}
                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-white/10"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-neutral-500 font-bold uppercase tracking-widest bg-[#0a1628] px-2">or credentials</span>
                  <div className="flex-grow border-t border-white/10"></div>
                </div>

                {/* Errors display */}
                {loginError && (
                  <div className="p-3.5 bg-red-500/15 border border-red-500/30 text-red-200 font-bold text-[11px] rounded-xl text-center">
                    ⚠️ {loginError}
                  </div>
                )}

                {/* Email Form */}
                <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label className="block text-neutral-350 font-bold text-left">Business Email Address</label>
                    <div className="relative font-semibold text-xs font-sans">
                      <span className="absolute top-3.5 left-3 text-neutral-500">
                        <Mail className="w-4 h-4" />
                      </span>
                      <input
                        type="email"
                        required
                        placeholder="owner@bloom.com"
                        value={loginEmail}
                        onChange={e => setLoginEmail(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-neutral-350 font-bold text-left">Secure Password</label>
                    <div className="relative font-semibold text-xs font-sans">
                      <span className="absolute top-3.5 left-3 text-neutral-500">
                        <Lock className="w-4 h-4" />
                      </span>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#3b82f6] hover:bg-[#2563eb] text-white rounded-xl font-bold transition-all shadow-md pointer-events-auto cursor-pointer"
                  >
                    Authenticate Account →
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (route === '/dashboard' || route === '/subscriber/dashboard') && tenantToken && tenantSub ? (
          
          /* 3. STEP 2 - SUBSCRIBER DASHBOARD FLOW */
          <SubscriberDashboard 
            subscriber={tenantSub}
            token={tenantToken}
            onLogout={handleLogoutAction}
          />
        ) : (
          
          /* 4. HOME / LANDING & showcase DEMOS (SaaS BOOKING FLOW) */
          <div className="space-y-12">
            
            {/* SaaS Home Presentation Block */}
            {viewMode === 'none' && (
              <SaaSLandingPage 
                onStartFreeTrial={() => { setIsRegisterMode(true); navigateTo('/auth'); }}
                onSeeLiveDemo={() => {
                  setActiveIndustryId('salon');
                  setViewMode('client');
                }}
              />
            )}

            {/* Showcase View Container (Mounting original Evergreen Schedule Hub exactly as was) */}
            {viewMode !== 'none' && (
              <div className="space-y-4">
                <div className="bg-[#0a1628] border border-[#3b82f6]/40 p-5 rounded-3xl max-w-4xl mx-auto transition-all flex flex-col md:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-neutral-200 font-bold text-left leading-relaxed">
                    💡 You are viewing a live demo — completely free to join. You only pay when your customers pay you. We take 3% per booking, nothing else ever.
                  </p>
                  <button
                    onClick={() => { setIsRegisterMode(true); navigateTo('/auth'); }}
                    className="px-5 py-2.5 bg-[#f0a500] hover:bg-[#cc8d00] text-black font-black text-xs rounded-xl shadow-[0_2px_15px_rgba(240,165,0,0.25)] transition-all cursor-pointer border border-[#f0a500] uppercase tracking-wider whitespace-nowrap flex items-center gap-1.5"
                    id="banner-signup-btn"
                  >
                    <span>Set Up Your Free Account</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                  </button>
                </div>
                
                {viewMode === 'client' ? (
                  <ClientBooking
                    business={currentBusiness}
                    appointments={appointments.filter(a => a.serviceId.startsWith(activeIndustryId))}
                    onAddAppointment={handleAddAppointment}
                    onAddPayment={(p) => setPayments(prev => [p, ...prev])}
                    activeIndustry={activeIndustryId}
                  />
                ) : (
                  <ProviderDashboard
                    business={currentBusiness}
                    appointments={appointments.filter(a => a.serviceId.startsWith(activeIndustryId))}
                    payments={payments.filter(p => {
                      const target = appointments.find(a => a.id === p.appointmentId);
                      return target && target.serviceId.startsWith(activeIndustryId);
                    })}
                    reminderLogs={reminderLogs.filter(log => {
                      const target = appointments.find(a => a.id === log.appointmentId);
                      return target && target.serviceId.startsWith(activeIndustryId);
                    })}
                    onUpdateAppointment={(id, updated) => setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...updated } : a))}
                    onDeleteAppointment={(id) => setAppointments(prev => prev.filter(a => a.id !== id))}
                    onUpdatePayment={(id, updated) => setPayments(prev => prev.map(p => p.id === id ? { ...p, ...updated } : p))}
                    onAddReminderLog={(log) => setReminderLogs(prev => [log, ...prev])}
                    reminderTemplates={reminderTemplates}
                    onUpdateTemplate={(id, body, subject) => setReminderTemplates(prev => prev.map(t => t.id === id ? { ...t, body, ...(subject ? { subject } : {}) } : t))}
                    onResetDatabase={() => {
                      setAppointments(INITIAL_APPOINTMENTS);
                      setPayments([]);
                      setReminderLogs([]);
                    }}
                  />
                )}
              </div>
            )}

          </div>
        )}

      </main>

      {/* ==========================================
          LOGIN PORTAL MODAL
          ========================================== */}
      {showLogin && (
        <div className="fixed inset-0 bg-[#030712]/92 backdrop-blur-md flex items-start justify-center p-4 z-50 animate-fadeIn overflow-y-auto">
          <div className="my-auto bg-[#0a1628] rounded-3xl border border-[#3b82f6]/40 p-8 max-w-md w-full space-y-6 shadow-[0_4px_30px_rgba(59,130,246,0.15)] text-neutral-150 transition-all duration-300 relative">
            
            {/* Close Button */}
            <button 
              onClick={() => { setShowLogin(false); setLoginError(null); }}
              className="absolute top-5 right-5 text-neutral-400 hover:text-white text-lg font-bold focus:outline-none pointer-events-auto cursor-pointer transition-all w-8 h-8 rounded-full bg-white/5 flex items-center justify-center"
              title="Close Portal"
              aria-label="Close"
            >
              ✕
            </button>

            {/* Back to Landing Page Link */}
            <div className="flex justify-start -mt-3 pb-1">
              <button
                type="button"
                onClick={() => { setShowLogin(false); setLoginError(null); }}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-neutral-300 hover:text-white font-bold transition-all pointer-events-auto cursor-pointer flex items-center gap-1.5 border border-white/5"
              >
                ← Back to Landing Page
              </button>
            </div>

            {/* Main Header */}
            <div className="text-center space-y-1.5 pb-2">
              <h2 className="text-2xl font-black text-white tracking-tight">Welcome to Evergreen Scheduling Hub</h2>
              <p className="text-xs text-neutral-400">Join over 100,000+ top-rated wellness & booking partners</p>
            </div>

            {/* Segmented Tab Bar - Only for Business Owners */}
            <div className="p-1 bg-[#030712] border border-[#3b82f6]/20 rounded-2xl text-center">
              <div className="py-2.5 px-3 rounded-xl font-bold text-xs bg-[#3b82f6] text-white shadow-md flex flex-col items-center justify-center gap-0.5">
                <span className="text-[13px] font-black">💼 For Business</span>
                <span className="text-[9px] opacity-80 font-normal">Manage schedule and automated services</span>
              </div>
            </div>

            {/* Sub-header context */}
            <div className="text-center space-y-1">
              <h3 className="text-md font-bold uppercase tracking-wider text-[11px] text-[#f0a500]">
                {loginRole === 'business'
                  ? (isRegisterMode ? "Business Registration" : "Business Creator Portal")
                  : (isRegisterMode ? "Customer Registration" : "Customer Express Checkout")
                }
              </h3>
              <p className="text-[11px] text-neutral-400">
                {isRegisterMode ? "Fill in details below to create your account" : "Enter credentials to access your account"}
              </p>
            </div>

            {/* Display Errors */}
            {loginError && (
              <div className="p-3 bg-red-500/15 border border-red-500/30 text-red-200 font-bold text-[11px] rounded-xl text-center">
                ⚠️ {loginError}
              </div>
            )}

            {/* SOCIAL ENTRY PLUGS */}
            {!isRegisterMode && (
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  className="w-full py-2.5 px-4 bg-[#030712] border border-white/10 hover:border-[#3b82f6]/50 rounded-xl text-xs font-bold text-white transition-all pointer-events-auto cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <Chrome className="w-4 h-4 text-rose-500 fill-rose-500/10" />
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialLogin('facebook')}
                  className="w-full py-2.5 px-4 bg-[#030712] border border-white/10 hover:border-[#3b82f6]/50 rounded-xl text-xs font-bold text-white transition-all pointer-events-auto cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <Facebook className="w-4 h-4 text-[#1877f2] fill-[#1877f2]/10" />
                  <span>Continue with Facebook</span>
                </button>

                {/* Apple login is ONLY offered to Customers (per requirements) */}
                {loginRole === 'client' && (
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('apple')}
                    className="w-full py-2.5 px-4 bg-[#030712] border border-white/10 hover:border-[#3b82f6]/50 rounded-xl text-xs font-bold text-white transition-all pointer-events-auto cursor-pointer flex items-center justify-center gap-2.5"
                  >
                    <Apple className="w-4 h-4 text-white fill-white/10" />
                    <span>Continue with Apple</span>
                  </button>
                )}
              </div>
            )}

            {/* Separator */}
            {!isRegisterMode && (
              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-white/10"></div>
                <span className="flex-shrink mx-4 text-[10px] text-neutral-500 font-bold uppercase tracking-widest bg-[#0a1628] px-2">or email</span>
                <div className="flex-grow border-t border-white/10"></div>
              </div>
            )}

            {/* Dynamic Form Input */}
            <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-semibold">
              
              {isRegisterMode && loginRole === 'business' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-neutral-300 font-bold">Business Name</label>
                    <div className="relative">
                      <span className="absolute top-3 left-3 text-neutral-400">
                        <Building className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Bloom Hair Spa"
                        value={regBusinessName}
                        onChange={e => setRegBusinessName(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-neutral-300 font-bold">Owner Name</label>
                    <div className="relative">
                      <span className="absolute top-3 left-3 text-neutral-400">
                        <User className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Genevieve Bloom"
                        value={regOwnerName}
                        onChange={e => setRegOwnerName(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                      />
                    </div>
                  </div>
                </>
              )}

              {isRegisterMode && loginRole === 'client' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-neutral-300 font-bold">Full Name</label>
                    <div className="relative">
                      <span className="absolute top-3 left-3 text-neutral-400">
                        <User className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Julianne Vance"
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-neutral-300 font-bold">Contact Phone (Optional)</label>
                    <div className="relative">
                      <span className="absolute top-3 left-3 text-neutral-400">
                        <Phone className="w-4 h-4" />
                      </span>
                      <input
                        type="tel"
                        placeholder="e.g. +44 7911 123456"
                        value={regPhone}
                        onChange={e => setRegPhone(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="block text-neutral-300 font-bold">Email Address</label>
                <div className="relative">
                  <span className="absolute top-3 left-3 text-neutral-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    placeholder={loginRole === 'business' ? "owner@bloom.com" : "guest@gmail.com"}
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-neutral-300 font-bold">Account Password</label>
                <div className="relative">
                  <span className="absolute top-3 left-3 text-neutral-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-3 rounded-xl border border-white/10 bg-[#030712] text-white focus:outline-none focus:border-[#3b82f6] transition-colors"
                  />
                </div>
              </div>

              {/* Seed Helper Alert Box (Shown only in login mode for helpful demo) */}
              {!isRegisterMode && (
                <div className="bg-[#030712] border border-[#f0a500]/25 p-3.5 rounded-2xl text-[11px] text-neutral-300 space-y-1">
                  <div className="flex items-center gap-1 font-bold text-[#f0a500]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Sandbox Demo Accounts:</span>
                  </div>
                  {loginRole === 'business' ? (
                    <p className="leading-relaxed">
                      👉 Use: <strong className="text-white">owner@bloom.com</strong> • Code: <strong className="text-white">password123</strong>
                    </p>
                  ) : (
                    <p className="leading-relaxed">
                      👉 Use: <strong className="text-white">guest@gmail.com</strong> • Code: <strong className="text-white">client123</strong>
                    </p>
                  )}
                  <p className="text-[10px] text-neutral-400 font-normal">
                    (Alternatively, register a new account instantly by clicking the registration switch below!)
                  </p>
                </div>
              )}

              {/* Dynamic Sign up / Sign in Toggle Swapper Link */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsRegisterMode(!isRegisterMode);
                    setLoginError(null);
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors pointer-events-auto cursor-pointer"
                >
                  {isRegisterMode 
                    ? "Already have an account? Sign in here" 
                    : "Don't have an account? Create one now"
                  }
                </button>
              </div>

              {/* Actions Footer */}
              <div className="flex gap-3 pt-4 justify-end border-t border-white/5">
                <button
                  type="button"
                  onClick={() => { setShowLogin(false); setLoginError(null); }}
                  className="px-4.5 py-3 border border-white/10 text-neutral-300 hover:text-white rounded-xl hover:bg-white/5 transition-all pointer-events-auto cursor-pointer font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white font-black rounded-xl transition-all shadow-md pointer-events-auto cursor-pointer"
                >
                  {isRegisterMode 
                    ? (loginRole === 'business' ? "Create Business Account →" : "Create Customer Account →")
                    : (loginRole === 'business' ? "Manage Business →" : "Continue Booking →")
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Persistent footer */}
      <footer className="border-t border-neutral-250 dark:border-neutral-800 py-6 text-center text-[10px] text-neutral-400 dark:text-neutral-500 font-semibold font-sans">
        <p>© 2026 Evergreen Scheduling Hub. Hand-crafted with high-contrast Inter typography and Stripe Connect payouts.</p>
      </footer>
    </div>
  );
}
