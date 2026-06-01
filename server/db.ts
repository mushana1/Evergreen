import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface Subscriber {
  id: string;
  business_name: string;
  owner_name: string;
  email: string;
  password?: string;
  plan: 'starter' | 'pro';
  slug: string;
  stripe_customer_id: string;
  stripe_connect_id: string | null;
  theme: string;
  status?: 'active' | 'past_due' | 'unpaid' | 'deauthorized';
  warningMessage?: string;
  currency?: string;
}

export interface Service {
  id: string;
  subscriber_id: string;
  name: string;
  duration_mins: number;
  price: number;
}

export interface Staff {
  id: string;
  subscriber_id: string;
  name: string;
  title: string;
}

export interface StaffService {
  staff_id: string;
  service_id: string;
}

export interface Booking {
  id: string;
  subscriber_id: string;
  service_id: string;
  staff_id: string;
  customer_email: string;
  customer_name?: string;
  customer_phone?: string;
  reminder_sent?: boolean;
  datetime: string;
  amount_paid: number;
  stripe_payment_id: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
}

const DB_FILE_PATH = path.join(process.cwd(), 'db.json');

export class Database {
  private supabase: SupabaseClient | null = null;
  private localDb: any = null;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL || '';
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
    if (supabaseUrl && supabaseAnonKey) {
      this.supabase = createClient(supabaseUrl, supabaseAnonKey);
      console.log('⚡ Supabase Client initialized successfully.');
    } else {
      console.log('⚠️ Supabase environment variables missing. Falling back to Local File (db.json)');
      this.initLocalDb();
    }
  }

  private initLocalDb() {
    const initialDbState = {
      customers: [
        {
          id: 'cust-demo',
          name: 'Julianne Vance',
          email: 'guest@gmail.com',
          password: 'client123',
          phone: '+44 7911 123456'
        }
      ],
      subscribers: [
        {
          id: 'sub-demobloom',
          business_name: 'Bloom Hair Spa',
          owner_name: 'Genevieve Bloom',
          email: 'owner@bloom.com',
          password: 'password123',
          plan: 'pro',
          slug: 'bloom-hair-spa',
          stripe_customer_id: 'cus_demo123',
          stripe_connect_id: 'acct_demo123',
          theme: 'salon',
        },
        {
          id: 'sub-demozenith',
          business_name: 'Zenith Strategic Coaching',
          owner_name: 'Marcus Vance',
          email: 'marcus@zenith.com',
          password: 'password123',
          plan: 'starter',
          slug: 'zenith-coaching',
          stripe_customer_id: 'cus_demo456',
          stripe_connect_id: null,
          theme: 'coach',
        },
        {
          id: 'sub-democarepoint',
          business_name: 'CarePoint Preventive Wellness',
          owner_name: 'Dr. Evelyn Gray',
          email: 'owner@carepoint.com',
          password: 'password123',
          plan: 'pro',
          slug: 'carepoint-medical',
          stripe_customer_id: 'cus_demo789',
          stripe_connect_id: 'acct_demo789',
          theme: 'nurse',
        },
        {
          id: 'sub-demotutor',
          business_name: 'Zenith Tutor Academy',
          owner_name: 'Prof. Alistair Ross',
          email: 'owner@zenithtutor.com',
          password: 'password123',
          plan: 'pro',
          slug: 'zenith-tutor',
          stripe_customer_id: 'cus_demo101',
          stripe_connect_id: 'acct_demo101',
          theme: 'tutor',
        }
      ],
      services: [
        { id: 'srv-bloom1', subscriber_id: 'sub-demobloom', name: 'Deep Tissue Botanical Hair Treatment', duration_mins: 60, price: 95 },
        { id: 'srv-bloom2', subscriber_id: 'sub-demobloom', name: 'Artisanal Balayage & Blow Dry', duration_mins: 120, price: 185 },
        { id: 'srv-bloom3', subscriber_id: 'sub-demobloom', name: 'Organic HydraFacial Treatment', duration_mins: 60, price: 110 },
        { id: 'srv-bloom4', subscriber_id: 'sub-demobloom', name: 'Classic Gel Mani-Pedi Session', duration_mins: 45, price: 65 },
        { id: 'srv-bloom5', subscriber_id: 'sub-demobloom', name: 'Botanical Aromatherapy Massage', duration_mins: 60, price: 95 },
        { id: 'srv-zenith1', subscriber_id: 'sub-demozenith', name: 'Executive Breakthrough Session', duration_mins: 90, price: 250 },
        { id: 'srv-zenith2', subscriber_id: 'sub-demozenith', name: 'Weekly Performance Coaching Session', duration_mins: 60, price: 150 },
        { id: 'srv-zenith3', subscriber_id: 'sub-demozenith', name: 'Startup Pitch & Funding Review', duration_mins: 75, price: 210 },
        { id: 'srv-zenith4', subscriber_id: 'sub-demozenith', name: 'High-Performance Team Workshop', duration_mins: 120, price: 350 },
        { id: 'srv-zenith5', subscriber_id: 'sub-demozenith', name: 'Strategic Career Exit & Pivot Session', duration_mins: 60, price: 180 },
        { id: 'srv-nurse1', subscriber_id: 'sub-democarepoint', name: 'Premium Hydration & Vitamin IV Infusion', duration_mins: 45, price: 180 },
        { id: 'srv-nurse2', subscriber_id: 'sub-democarepoint', name: 'Complete Health Risk & Wellness Assessment', duration_mins: 60, price: 140 },
        { id: 'srv-nurse3', subscriber_id: 'sub-democarepoint', name: 'Pediatric Growth & Wellness Counseling', duration_mins: 45, price: 110 },
        { id: 'srv-nurse4', subscriber_id: 'sub-democarepoint', name: 'Comprehensive Post-Operative Check', duration_mins: 75, price: 195 },
        { id: 'srv-nurse5', subscriber_id: 'sub-democarepoint', name: 'Therapeutic B12 Booster Shot', duration_mins: 15, price: 45 },
        { id: 'srv-tutor1', subscriber_id: 'sub-demotutor', name: 'Advanced SAT/ACT Mathematics Coaching', duration_mins: 60, price: 85 },
        { id: 'srv-tutor2', subscriber_id: 'sub-demotutor', name: 'College Admissions Essay Coaching', duration_mins: 60, price: 115 },
        { id: 'srv-tutor3', subscriber_id: 'sub-demotutor', name: 'AP Chemistry & Physics Lab Mastery', duration_mins: 90, price: 125 },
        { id: 'srv-tutor4', subscriber_id: 'sub-demotutor', name: 'High School Biology & Genetics Deep-Dive', duration_mins: 60, price: 75 },
        { id: 'srv-tutor5', subscriber_id: 'sub-demotutor', name: 'Academic Writing & Rhetoric Coaching', duration_mins: 60, price: 80 }
      ],
      staff: [
        { id: 'st-chloe', subscriber_id: 'sub-demobloom', name: 'Chloe Bennett', title: 'Master Colorist' },
        { id: 'st-ethan', subscriber_id: 'sub-demobloom', name: 'Ethan Brooks', title: 'Nails & Hair Specialist' },
        { id: 'st-marcus', subscriber_id: 'sub-demozenith', name: 'Marcus Vance', title: 'Principal Performance Coach' },
        { id: 'st-sarah', subscriber_id: 'sub-demozenith', name: 'Dr. Sarah Jenkins', title: 'Cognitive Performance Lead' },
        { id: 'st-evelyn', subscriber_id: 'sub-democarepoint', name: 'Nurse Evelyn Gray, RN', title: 'Advanced Infusionist & Wellness Caretaker' },
        { id: 'st-david', subscriber_id: 'sub-democarepoint', name: 'David Chen, FNP-C', title: 'Family Nurse Practitioner' },
        { id: 'st-alistair', subscriber_id: 'sub-demotutor', name: 'Prof. Alistair Ross', title: 'Senior Math & Physics Lead' },
        { id: 'st-emily', subscriber_id: 'sub-demotutor', name: 'Emily Ramirez, MFA', title: 'College Essay & Humanities Consultant' }
      ],
      staff_services: [
        { staff_id: 'st-chloe', service_id: 'srv-bloom1' },
        { staff_id: 'st-chloe', service_id: 'srv-bloom2' },
        { staff_id: 'st-chloe', service_id: 'srv-bloom3' },
        { staff_id: 'st-chloe', service_id: 'srv-bloom4' },
        { staff_id: 'st-chloe', service_id: 'srv-bloom5' },
        { staff_id: 'st-ethan', service_id: 'srv-bloom1' },
        { staff_id: 'st-ethan', service_id: 'srv-bloom2' },
        { staff_id: 'st-ethan', service_id: 'srv-bloom3' },
        { staff_id: 'st-ethan', service_id: 'srv-bloom4' },
        { staff_id: 'st-ethan', service_id: 'srv-bloom5' },
        { staff_id: 'st-marcus', service_id: 'srv-zenith1' },
        { staff_id: 'st-marcus', service_id: 'srv-zenith2' },
        { staff_id: 'st-marcus', service_id: 'srv-zenith3' },
        { staff_id: 'st-marcus', service_id: 'srv-zenith4' },
        { staff_id: 'st-marcus', service_id: 'srv-zenith5' },
        { staff_id: 'st-sarah', service_id: 'srv-zenith1' },
        { staff_id: 'st-sarah', service_id: 'srv-zenith2' },
        { staff_id: 'st-sarah', service_id: 'srv-zenith3' },
        { staff_id: 'st-sarah', service_id: 'srv-zenith4' },
        { staff_id: 'st-sarah', service_id: 'srv-zenith5' },
        { staff_id: 'st-evelyn', service_id: 'srv-nurse1' },
        { staff_id: 'st-evelyn', service_id: 'srv-nurse2' },
        { staff_id: 'st-evelyn', service_id: 'srv-nurse3' },
        { staff_id: 'st-evelyn', service_id: 'srv-nurse4' },
        { staff_id: 'st-evelyn', service_id: 'srv-nurse5' },
        { staff_id: 'st-david', service_id: 'srv-nurse1' },
        { staff_id: 'st-david', service_id: 'srv-nurse2' },
        { staff_id: 'st-david', service_id: 'srv-nurse3' },
        { staff_id: 'st-david', service_id: 'srv-nurse4' },
        { staff_id: 'st-david', service_id: 'srv-nurse5' },
        { staff_id: 'st-alistair', service_id: 'srv-tutor1' },
        { staff_id: 'st-alistair', service_id: 'srv-tutor2' },
        { staff_id: 'st-alistair', service_id: 'srv-tutor3' },
        { staff_id: 'st-alistair', service_id: 'srv-tutor4' },
        { staff_id: 'st-alistair', service_id: 'srv-tutor5' },
        { staff_id: 'st-emily', service_id: 'srv-tutor1' },
        { staff_id: 'st-emily', service_id: 'srv-tutor2' },
        { staff_id: 'st-emily', service_id: 'srv-tutor3' },
        { staff_id: 'st-emily', service_id: 'srv-tutor4' },
        { staff_id: 'st-emily', service_id: 'srv-tutor5' }
      ],
      bookings: [
        {
          id: 'bk-1',
          subscriber_id: 'sub-demobloom',
          service_id: 'srv-bloom1',
          staff_id: 'st-chloe',
          customer_email: 'customer1@test.com',
          datetime: '2026-05-30 11:00',
          amount_paid: 95,
          stripe_payment_id: 'pi_demo_booking1'
        }
      ]
    };

    try {
      if (fs.existsSync(DB_FILE_PATH)) {
        const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
        this.localDb = JSON.parse(raw);
      } else {
        this.localDb = initialDbState;
        fs.writeFileSync(DB_FILE_PATH, JSON.stringify(this.localDb, null, 2), 'utf-8');
      }
    } catch (e) {
      this.localDb = initialDbState;
    }
  }

  private saveLocal() {
    if (this.localDb) {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(this.localDb, null, 2), 'utf-8');
    }
  }

  // SUBSCRIBERS
  async getSubscribers(): Promise<Subscriber[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('subscribers').select('*');
      if (error) throw error;
      return data || [];
    }
    return this.localDb.subscribers;
  }

  async getSubscriberById(id: string): Promise<Subscriber | undefined> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('subscribers').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data || undefined;
    }
    return this.localDb.subscribers.find((s: Subscriber) => s.id === id);
  }

  async getSubscriberBySlug(slug: string): Promise<Subscriber | undefined> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('subscribers').select('*').eq('slug', slug).maybeSingle();
      if (error) throw error;
      if (data) return data;
    } else {
      let found = this.localDb.subscribers.find((s: Subscriber) => s.slug === slug);
      if (found) return found;
    }

    // Robust mapping fallbacks for demo slugs if not in db
    const idMap: Record<string, string> = {
      'bloom-hair-spa': 'sub-demobloom',
      'bloom-salon': 'sub-demobloom',
      'zenith-coaching': 'sub-demozenith',
      'apex-fitness-studio': 'sub-demozenith',
      'apex-fitness': 'sub-demozenith',
      'carepoint-medical': 'sub-democarepoint',
      'carepoint-preventive-wellness': 'sub-democarepoint',
      'zenith-tutor': 'sub-demotutor',
      'zenith-tutor-skin': 'sub-demotutor'
    };

    const mappedId = idMap[slug];
    if (mappedId) {
      return await this.getSubscriberById(mappedId);
    }
    return undefined;
  }

  async getSubscriberByEmail(email: string): Promise<Subscriber | undefined> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('subscribers').select('*').ilike('email', email.trim()).maybeSingle();
      if (error) throw error;
      return data || undefined;
    }
    return this.localDb.subscribers.find((s: Subscriber) => s.email.toLowerCase() === email.toLowerCase().trim());
  }

  async addSubscriber(sub: Subscriber): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('subscribers').insert(sub);
      if (error) throw error;
    } else {
      this.localDb.subscribers.push(sub);
      this.saveLocal();
    }
  }

  async updateSubscriber(id: string, updates: Partial<Subscriber>): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('subscribers').update(updates).eq('id', id);
      if (error) throw error;
    } else {
      const idx = this.localDb.subscribers.findIndex((s: Subscriber) => s.id === id);
      if (idx !== -1) {
        this.localDb.subscribers[idx] = { ...this.localDb.subscribers[idx], ...updates };
        this.saveLocal();
      }
    }
  }

  // SERVICES
  async getServices(subscriber_id?: string): Promise<Service[]> {
    if (this.supabase) {
      let query = this.supabase.from('services').select('*');
      if (subscriber_id) {
        query = query.eq('subscriber_id', subscriber_id);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
    if (subscriber_id) {
      return this.localDb.services.filter((s: Service) => s.subscriber_id === subscriber_id);
    }
    return this.localDb.services;
  }

  async getServiceById(id: string): Promise<Service | undefined> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('services').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data || undefined;
    }
    return this.localDb.services.find((s: Service) => s.id === id);
  }

  async addService(service: Service): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('services').insert(service);
      if (error) throw error;
    } else {
      this.localDb.services.push(service);
      this.saveLocal();
    }
  }

  async updateService(id: string, updates: Partial<Service>): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('services').update(updates).eq('id', id);
      if (error) throw error;
    } else {
      const idx = this.localDb.services.findIndex((s: Service) => s.id === id);
      if (idx !== -1) {
        this.localDb.services[idx] = { ...this.localDb.services[idx], ...updates };
        this.saveLocal();
      }
    }
  }

  async deleteService(id: string): Promise<void> {
    if (this.supabase) {
      await this.supabase.from('staff_services').delete().eq('service_id', id);
      const { error } = await this.supabase.from('services').delete().eq('id', id);
      if (error) throw error;
    } else {
      this.localDb.services = this.localDb.services.filter((s: Service) => s.id !== id);
      this.localDb.staff_services = this.localDb.staff_services.filter((ss: StaffService) => ss.service_id !== id);
      this.saveLocal();
    }
  }

  // STAFF
  async getStaff(subscriber_id?: string): Promise<Staff[]> {
    if (this.supabase) {
      let query = this.supabase.from('staff').select('*');
      if (subscriber_id) {
        query = query.eq('subscriber_id', subscriber_id);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
    if (subscriber_id) {
      return this.localDb.staff.filter((s: Staff) => s.subscriber_id === subscriber_id);
    }
    return this.localDb.staff;
  }

  async getStaffById(id: string): Promise<Staff | undefined> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('staff').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data || undefined;
    }
    return this.localDb.staff.find((s: Staff) => s.id === id);
  }

  async addStaff(st: Staff): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('staff').insert(st);
      if (error) throw error;
    } else {
      this.localDb.staff.push(st);
      this.saveLocal();
    }
  }

  async updateStaff(id: string, updates: Partial<Staff>): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('staff').update(updates).eq('id', id);
      if (error) throw error;
    } else {
      const idx = this.localDb.staff.findIndex((s: Staff) => s.id === id);
      if (idx !== -1) {
        this.localDb.staff[idx] = { ...this.localDb.staff[idx], ...updates };
        this.saveLocal();
      }
    }
  }

  async deleteStaff(id: string): Promise<void> {
    if (this.supabase) {
      await this.supabase.from('staff_services').delete().eq('staff_id', id);
      const { error } = await this.supabase.from('staff').delete().eq('id', id);
      if (error) throw error;
    } else {
      this.localDb.staff = this.localDb.staff.filter((s: Staff) => s.id !== id);
      this.localDb.staff_services = this.localDb.staff_services.filter((ss: StaffService) => ss.staff_id !== id);
      this.saveLocal();
    }
  }

  // STAFF SERVICES MAPPING
  async getStaffServices(): Promise<StaffService[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('staff_services').select('*');
      if (error) throw error;
      return data || [];
    }
    return this.localDb.staff_services;
  }

  async getStaffServiceIdsForStaff(staff_id: string): Promise<string[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('staff_services').select('service_id').eq('staff_id', staff_id);
      if (error) throw error;
      return (data || []).map(r => r.service_id);
    }
    return this.localDb.staff_services
      .filter((ss: StaffService) => ss.staff_id === staff_id)
      .map((ss: StaffService) => ss.service_id);
  }

  async setStaffServices(staff_id: string, service_ids: string[]): Promise<void> {
    if (this.supabase) {
      const { error: delError } = await this.supabase.from('staff_services').delete().eq('staff_id', staff_id);
      if (delError) throw delError;
      if (service_ids.length > 0) {
        const rows = service_ids.map(sid => ({ staff_id, service_id: sid }));
        const { error: insError } = await this.supabase.from('staff_services').insert(rows);
        if (insError) throw insError;
      }
    } else {
      this.localDb.staff_services = this.localDb.staff_services.filter((ss: StaffService) => ss.staff_id !== staff_id);
      service_ids.forEach(sid => {
        this.localDb.staff_services.push({ staff_id, service_id: sid });
      });
      this.saveLocal();
    }
  }

  // BOOKINGS
  async getBookings(subscriber_id?: string): Promise<Booking[]> {
    if (this.supabase) {
      let query = this.supabase.from('bookings').select('*');
      if (subscriber_id) {
        query = query.eq('subscriber_id', subscriber_id);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    }
    if (subscriber_id) {
      return this.localDb.bookings.filter((b: Booking) => b.subscriber_id === subscriber_id);
    }
    return this.localDb.bookings;
  }

  async addBooking(b: Booking): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('bookings').insert(b);
      if (error) throw error;
    } else {
      this.localDb.bookings.push(b);
      this.saveLocal();
    }
  }

  async updateBooking(id: string, updates: Partial<Booking>): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('bookings').update(updates).eq('id', id);
      if (error) throw error;
    } else {
      const idx = this.localDb.bookings.findIndex((b: Booking) => b.id === id);
      if (idx !== -1) {
        this.localDb.bookings[idx] = { ...this.localDb.bookings[idx], ...updates };
        this.saveLocal();
      }
    }
  }

  // CUSTOMERS
  async getCustomers(): Promise<CustomerUser[]> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('customers').select('*');
      if (error) throw error;
      return data || [];
    }
    return this.localDb.customers || [];
  }

  async getCustomerByEmail(email: string): Promise<CustomerUser | undefined> {
    if (this.supabase) {
      const { data, error } = await this.supabase.from('customers').select('*').ilike('email', email.trim()).maybeSingle();
      if (error) throw error;
      return data || undefined;
    }
    return (this.localDb.customers || []).find((c: CustomerUser) => c.email.toLowerCase() === email.toLowerCase().trim());
  }

  async addCustomer(c: CustomerUser): Promise<void> {
    if (this.supabase) {
      const { error } = await this.supabase.from('customers').insert(c);
      if (error) throw error;
    } else {
      if (!this.localDb.customers) {
        this.localDb.customers = [];
      }
      this.localDb.customers.push(c);
      this.saveLocal();
    }
  }
}

export const db = new Database();
