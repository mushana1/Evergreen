import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, 
  User, 
  Mail, 
  Lock, 
  Plus, 
  Trash2, 
  ArrowRight, 
  Check, 
  Briefcase, 
  Clock, 
  ChevronRight, 
  CreditCard 
} from 'lucide-react';

interface SubscriberSignupProps {
  onSuccess: (subscriber: any, token: string) => void;
  onGoBack: () => void;
}

export default function SubscriberSignup({ onSuccess, onGoBack }: SubscriberSignupProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Screen 1: Account
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [plan, setPlan] = useState<'starter' | 'pro'>('starter');

  // Screen 2: Services
  const [services, setServices] = useState<Array<{ name: string; duration_mins: number; price: number }>>([
    { name: '', duration_mins: 45, price: 50 }
  ]);

  // Screen 3: Staff
  const [staffList, setStaffList] = useState<Array<{ name: string; title: string; serviceIndices: number[] }>>([
    { name: '', title: '', serviceIndices: [0] }
  ]);

  // Add / Delete Services
  const addServiceField = () => {
    setServices([...services, { name: '', duration_mins: 45, price: 50 }]);
  };

  const removeServiceField = (index: number) => {
    if (services.length === 1) return;
    const newSrv = [...services];
    newSrv.splice(index, 1);
    setServices(newSrv);
    
    // Clean mappedIndices in staff list to avoid index out of bounds
    const updatedStaff = staffList.map(st => ({
      ...st,
      serviceIndices: st.serviceIndices
        .filter(idx => idx !== index)
        .map(idx => (idx > index ? idx - 1 : idx))
    }));
    setStaffList(updatedStaff);
  };

  const updateServiceField = (index: number, field: string, value: any) => {
    const updated = [...services];
    updated[index] = { ...updated[index], [field]: value };
    setServices(updated);
  };

  // Add / Delete Staff
  const addStaffField = () => {
    setStaffList([...staffList, { name: '', title: '', serviceIndices: [0] }]);
  };

  const removeStaffField = (index: number) => {
    if (staffList.length === 1) return;
    const newStaff = [...staffList];
    newStaff.splice(index, 1);
    setStaffList(newStaff);
  };

  const updateStaffField = (index: number, field: string, value: any) => {
    const updated = [...staffList];
    updated[index] = { ...updated[index], [field]: value };
    setStaffList(updated);
  };

  const toggleStaffService = (staffIndex: number, serviceIndex: number) => {
    const updated = [...staffList];
    const currentMappings = updated[staffIndex].serviceIndices;
    if (currentMappings.includes(serviceIndex)) {
      updated[staffIndex].serviceIndices = currentMappings.filter(idx => idx !== serviceIndex);
    } else {
      updated[staffIndex].serviceIndices = [...currentMappings, serviceIndex];
    }
    setStaffList(updated);
  };

  const handleNextStep1 = () => {
    if (!businessName || !ownerName || !email || !password) {
      setError('Please fill in all account fields.');
      return;
    }
    if (password.length < 5) {
      setError('Password must be at least 5 characters long.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleNextStep2 = () => {
    // Validate services
    const invalidService = services.some(s => !s.name || s.duration_mins <= 0 || s.price <= 0);
    if (invalidService) {
      setError('Please provide a valid name, duration, and price for all services.');
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleSubmitOnboarding = async () => {
    // Validate staff
    const invalidStaff = staffList.some(s => !s.name || !s.title || s.serviceIndices.length === 0);
    if (invalidStaff) {
      setError('Each staff member must have a name, title, and at least one mapped service.');
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      subscriber: {
        business_name: businessName,
        owner_name: ownerName,
        email,
        password,
        plan,
        theme: 'salon', // default initialized theme matching our Bloom setup
      },
      services,
      staff: staffList
    };

    try {
      const response = await fetch('/api/auth/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Account onboarding failed.');
      }

      onSuccess(data.subscriber, data.token);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Onboarding failed, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto my-6 px-4">
      {/* SaaS Branding Header */}
      <div className="text-center mb-8">
        <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 px-3 py-1 rounded-full uppercase tracking-wider">
          SaaS Dynamic Tenant Portal
        </span>
        <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight mt-3">
          Onboard Your Business
        </h2>
        <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
          Set up your interactive multi-theme booking page and Stripe transfers in under 5 minutes.
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8 bg-white/40 border border-neutral-200/50 p-4 rounded-2xl flex justify-between items-center relative">
        <div className="absolute left-1/2 -translate-x-1/2 h-1 bg-neutral-200 w-3/4 -z-10 rounded-full top-[2.25rem]">
          <div 
            className="h-full bg-linear-to-r from-blue-600 to-indigo-600 transition-all duration-300 rounded-full" 
            style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
          />
        </div>
        
        <button 
          onClick={() => step > 1 && setStep(1)} 
          className={`flex flex-col items-center gap-1.5 focus:outline-none z-10`}
        >
          <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
            step >= 1 ? 'bg-indigo-600 text-white shadow-xs' : 'bg-neutral-200 text-neutral-500'
          }`}>1</div>
          <span className="text-[10px] font-bold text-neutral-600 uppercase">Account Setup</span>
        </button>

        <button 
          onClick={() => { if(step === 3) setStep(2); }} 
          disabled={step === 1}
          className={`flex flex-col items-center gap-1.5 focus:outline-none z-10`}
        >
          <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
            step >= 2 ? 'bg-indigo-600 text-white shadow-xs' : 'bg-neutral-200 text-neutral-500'
          }`}>2</div>
          <span className="text-[10px] font-bold text-neutral-600 uppercase">First Service</span>
        </button>

        <div className="flex flex-col items-center gap-1.5 z-10 font-sans">
          <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
            step === 3 ? 'bg-indigo-600 text-white shadow-xs' : 'bg-neutral-200 text-neutral-500'
          }`}>3</div>
          <span className="text-[10px] font-bold text-neutral-600 uppercase">First Staff</span>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-rose-50 border border-rose-150 rounded-xl p-4 text-xs text-rose-700 font-medium">
          ⚠️ {error}
        </div>
      )}

      {/* STEP FORMS WRAPPERS */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-white rounded-3xl border border-sky-100 p-6 shadow-sm space-y-6"
          >
            <div className="border-b pb-3 mb-2">
              <h3 className="text-md font-bold text-neutral-900">Step 1 — Create Subscriber Account</h3>
              <p className="text-xs text-neutral-400">Establish credential defaults for your free booking portal.</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Business / Brand Name</label>
                <div className="relative">
                  <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Health Labs"
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">Your Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rachel Sterling"
                    value={ownerName}
                    onChange={e => setOwnerName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400" />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-600 mb-1">Secret Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-neutral-300 focus:outline-none focus:border-neutral-600 focus:ring-1 focus:ring-neutral-600"
                    />
                  </div>
                </div>
              </div>

              {/* 100% Free Signup confirmation */}
              <div className="bg-[#e0e7ff]/45 border border-indigo-200/50 p-4.5 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 font-bold text-indigo-700 text-xs uppercase tracking-wide">
                  <span className="text-sm">🛡️</span>
                  <span>100% Free Lifetime Account</span>
                </div>
                <p className="text-[11px] text-neutral-600 leading-relaxed font-medium">
                  Signing up for Evergreen Scheduling Hub is completely free. We do not require a credit card or subscription setups to create your custom multi-tenant booking portal.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4 justify-between border-t border-neutral-100">
              <button
                type="button"
                onClick={onGoBack}
                className="px-4 py-2.5 border border-neutral-300 rounded-xl font-bold text-xs hover:bg-neutral-150 transition-all pointer-events-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleNextStep1}
                className="px-5 py-2.5 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-xs hover:from-blue-700 hover:to-indigo-700 flex items-center gap-1.5 shadow-xs transition-all pointer-events-auto"
              >
                Next — Setup Services <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-white rounded-3xl border border-sky-100 p-6 shadow-sm space-y-6"
          >
            <div className="border-b pb-3 mb-2">
              <h3 className="text-md font-bold text-neutral-900">Step 2 — Add Your Service Offerings</h3>
              <p className="text-xs text-neutral-400">Starting catalog services. You can adjust prices and structures in dashboard.</p>
            </div>

            <div className="max-h-[350px] overflow-y-auto pr-2 space-y-4">
              {services.map((item, index) => (
                <div 
                  key={index} 
                  className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col sm:flex-row gap-3 relative group"
                >
                  <div className="flex-1 space-y-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-neutral-500 mb-0.5">Service Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Deep Tissue Therapy"
                        value={item.name}
                        onChange={e => updateServiceField(index, 'name', e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-600"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-neutral-500 mb-0.5">Duration (mins)</label>
                        <div className="relative">
                          <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
                          <input
                            type="number"
                            required
                            min={5}
                            step={5}
                            value={item.duration_mins}
                            onChange={e => updateServiceField(index, 'duration_mins', Number(e.target.value))}
                            className="w-full pl-8 pr-2 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white font-mono focus:outline-none focus:border-neutral-600"
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-neutral-500 mb-0.5">Price Target (£)</label>
                        <div className="relative">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400">£</span>
                          <input
                            type="number"
                            required
                            min={1}
                            value={item.price}
                            onChange={e => updateServiceField(index, 'price', Number(e.target.value))}
                            className="w-full pl-6 pr-2 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white font-mono font-bold text-neutral-800 focus:outline-none focus:border-neutral-600"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeServiceField(index)}
                      className="sm:self-end self-start p-2 bg-white text-rose-500 border border-neutral-200 hover:border-rose-400 hover:bg-rose-50 rounded-xl transition-all h-9 w-9 flex items-center justify-center pointer-events-auto"
                      title="Remove this service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addServiceField}
              className="w-full py-2.5 border-2 border-dashed border-sky-200 hover:border-sky-400 rounded-xl text-xs font-bold text-indigo-600 flex items-center justify-center gap-1.5 hover:bg-sky-50/30 transition-all pointer-events-auto"
            >
              <Plus className="w-4 h-4" /> Add Another Service Offer
            </button>

            <div className="flex gap-3 pt-4 justify-between border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 border border-neutral-300 rounded-xl font-bold text-xs hover:bg-neutral-150 transition-all pointer-events-auto"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleNextStep2}
                className="px-5 py-2.5 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-xs hover:from-blue-700 hover:to-indigo-700 flex items-center gap-1.5 shadow-xs transition-all pointer-events-auto"
              >
                Next — Setup Staff <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-white rounded-3xl border border-sky-100 p-6 shadow-sm space-y-6"
          >
            <div className="border-b pb-3 mb-2">
              <h3 className="text-md font-bold text-neutral-900">Step 3 — Add Your Providers / Staff</h3>
              <p className="text-xs text-neutral-400">Map which specialists deliver the starting services catalog items.</p>
            </div>

            <div className="max-h-[350px] overflow-y-auto pr-2 space-y-4">
              {staffList.map((staff, staffIndex) => (
                <div 
                  key={staffIndex} 
                  className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3 relative"
                >
                  <div className="flex items-center justify-between gap-3 border-b pb-2 mb-2">
                    <span className="text-[10px] font-extrabold text-neutral-400 uppercase">Provider #{staffIndex + 1}</span>
                    {staffList.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStaffField(staffIndex)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 border border-neutral-200 bg-white rounded-lg transition-all pointer-events-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-neutral-500 mb-0.5">Staff Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. Emily Carter"
                        value={staff.name}
                        onChange={e => updateStaffField(staffIndex, 'name', e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-600"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-neutral-500 mb-0.5">Job / Staff Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Lead Therapist"
                        value={staff.title}
                        onChange={e => updateStaffField(staffIndex, 'title', e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-600"
                      />
                    </div>
                  </div>

                  {/* Service Assignments Checkboxes */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] uppercase font-bold text-neutral-500">Delivered Services (Checkboxes)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {services.map((item, idx) => {
                        const srvName = item.name || `Draft Service #${idx + 1}`;
                        const isMapped = staff.serviceIndices.includes(idx);
                        return (
                          <label 
                            key={idx} 
                            className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer text-left transition-all bg-white select-none pointer-events-auto ${
                              isMapped ? 'border-indigo-200 bg-indigo-50/10 text-indigo-700' : 'border-neutral-200 text-neutral-600'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isMapped}
                              onChange={() => toggleStaffService(staffIndex, idx)}
                              className="accent-indigo-600"
                            />
                            <span className="truncate">{srvName}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addStaffField}
              className="w-full py-2.5 border-2 border-dashed border-sky-200 hover:border-sky-400 rounded-xl text-xs font-bold text-indigo-600 flex items-center justify-center gap-1.5 hover:bg-sky-50/30 transition-all pointer-events-auto"
            >
              <Plus className="w-4 h-4" /> Add Another Staff Member
            </button>

            <div className="flex gap-3 pt-4 justify-between border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 border border-neutral-300 rounded-xl font-bold text-xs hover:bg-neutral-150 transition-all pointer-events-auto"
              >
                Back
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleSubmitOnboarding}
                className="px-5 py-2.5 bg-linear-to-r from-emerald-600 to-indigo-600 text-white rounded-xl font-bold text-xs hover:from-emerald-700 hover:to-indigo-700 flex items-center gap-1.5 shadow-md transition-all disabled:opacity-50 pointer-events-auto"
              >
                {loading ? 'Creating Dashboard...' : 'Complete & Open Dashboard'} 
                {!loading && <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
