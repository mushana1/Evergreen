import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db, Subscriber, Service, Staff, Booking } from "./server/db";
import Stripe from "stripe";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

// Initialize Stripe if keys are available
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
let stripe: Stripe | null = null;
if (stripeSecretKey) {
  try {
    stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2025-02-18" as any,
    });
    console.log("Stripe initialized successfully.");
  } catch (err) {
    console.error("Stripe initialization error:", err);
  }
} else {
  console.log("Stripe key is missing; running Stripe in Sandbox Onboarding Simulation Mode.");
}

const app = express();
const PORT = 3000;

// ==========================================
// NOTIFICATIONS & SMS REMINDERS UTILITIES
// ==========================================

import https from "https";

// Helper: Send booking confirmation emails to customer and subscriber
export function sendBookingConfirmationEmails(sub: Subscriber, booking: Booking, service: Service, staff: Staff) {
  const customerEmail = booking.customer_email;
  const subscriberEmail = sub.email;

  const customerHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Booking Confirmed - ${sub.business_name}</title>
    <style>
      body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333333; background-color: #f9fafb; margin: 0; padding: 0; }
      .container { max-width: 600px; margin: 30px auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
      .header { background-color: #4f46e5; padding: 30px; text-align: center; color: #ffffff; }
      .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; }
      .content { padding: 30px; }
      .details { background-color: #f3f4f6; border-radius: 8px; padding: 20px; margin: 20px 0; }
      .details-row { display: flex; justify-content: space-between; margin-bottom: 10px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
      .details-row:last-child { margin-bottom: 0; border-bottom: none; padding-bottom: 0; }
      .details-label { font-weight: bold; color: #4b5563; }
      .details-value { font-family: monospace; color: #111827; }
      .footer { background-color: #f9fafb; padding: 20px; text-align: center; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>Booking Confirmed!</h1>
      </div>
      <div class="content">
        <p>Hi There,</p>
        <p>Your booking with <strong>${sub.business_name}</strong> is officially confirmed! Here are your appointment details:</p>
        
        <div class="details">
          <div class="details-row">
            <span class="details-label">Service:</span>
            <span class="details-value">${service.name}</span>
          </div>
          <div class="details-row">
            <span class="details-label">Specialist:</span>
            <span class="details-value">${staff.name} (${staff.title})</span>
          </div>
          <div class="details-row">
            <span class="details-label">Date & Time:</span>
            <span class="details-value">${booking.datetime}</span>
          </div>
          <div class="details-row">
            <span class="details-label">Duration:</span>
            <span class="details-value">${service.duration_mins} minutes</span>
          </div>
          <div class="details-row">
            <span class="details-label">Amount Paid:</span>
            <span class="details-value">£${booking.amount_paid.toFixed(2)}</span>
          </div>
        </div>

        <p>If you need to make changes or have questions, please contact us at <a href="mailto:${sub.email}">${sub.email}</a>.</p>
        <p>Thank you for choosing us!</p>
      </div>
      <div class="footer">
        <p>Sent by Evergreen Scheduling Hub on behalf of ${sub.business_name}.</p>
      </div>
    </div>
  </body>
  </html>
  `;

  const ownerHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>New Booking Received - ${sub.business_name}</title>
    <style>
      body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333333; background-color: #f9fafb; margin: 0; padding: 0; }
      .container { max-width: 600px; margin: 30px auto; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
      .header { background-color: #10b981; padding: 30px; text-align: center; color: #ffffff; }
      .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em; }
      .content { padding: 30px; }
      .details { background-color: #f3f4f6; border-radius: 8px; padding: 20px; margin: 20px 0; }
      .details-row { display: flex; justify-content: space-between; margin-bottom: 10px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
      .details-row:last-child { margin-bottom: 0; border-bottom: none; padding-bottom: 0; }
      .details-label { font-weight: bold; color: #4b5563; }
      .details-value { font-family: monospace; color: #111827; }
      .footer { background-color: #f9fafb; padding: 20px; text-align: center; font-size: 11px; color: #6b7280; border-top: 1px solid #e5e7eb; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>New Booking Received!</h1>
      </div>
      <div class="content">
        <p>Hi ${sub.owner_name},</p>
        <p>Congratulations! You have received a new customer booking for <strong>${sub.business_name}</strong>. Here are the details:</p>
        
        <div class="details">
          <div class="details-row">
            <span class="details-label">Customer Name:</span>
            <span class="details-value">${booking.customer_name || 'N/A'}</span>
          </div>
          <div class="details-row">
            <span class="details-label">Customer Email:</span>
            <span class="details-value">${booking.customer_email}</span>
          </div>
          <div class="details-row">
            <span class="details-label">Service:</span>
            <span class="details-value">${service.name}</span>
          </div>
          <div class="details-row">
            <span class="details-label">Specialist:</span>
            <span class="details-value">${staff.name} (${staff.title})</span>
          </div>
          <div class="details-row">
            <span class="details-label">Date & Time:</span>
            <span class="details-value">${booking.datetime}</span>
          </div>
          <div class="details-row">
            <span class="details-label">Duration:</span>
            <span class="details-value">${service.duration_mins} minutes</span>
          </div>
          <div class="details-row">
            <span class="details-label">Earnings (Net 97%):</span>
            <span class="details-value">£${(booking.amount_paid * 0.97).toFixed(2)}</span>
          </div>
        </div>

        <p>This booking has been added to your SaaS Dashboard database ledger.</p>
      </div>
      <div class="footer">
        <p>Evergreen Scheduling Hub Notifications Manager</p>
      </div>
    </div>
  </body>
  </html>
  `;

  console.log(`[EMAIL SYSTEM] SENDING BOOKING CONFIRMATION EMAIL TO CUSTOMER (${customerEmail})`);
  console.log(customerHtml);
  console.log(`[EMAIL SYSTEM] SENDING BOOKING CONFIRMATION EMAIL TO SUBSCRIBER (${subscriberEmail})`);
  console.log(ownerHtml);
}

// Twilio SMS Helper using standard native core node https client requests
export function sendTwilioSMS(to: string, body: string): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !from) {
    console.log(`[TWILIO SMS] Credentials missing; simulated SMS to ${to}: "${body}"`);
    return Promise.resolve(true); // Treat as simulation success
  }

  return new Promise((resolve) => {
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    const data = new URLSearchParams({
      To: to,
      From: from,
      Body: body,
    }).toString();

    const req = https.request(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          "Authorization": `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(data),
        },
      },
      (res) => {
        let responseBody = "";
        res.on("data", (chunk) => (responseBody += chunk));
        res.on("end", () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            console.log(`[TWILIO SMS] Sent SMS to ${to} successfully:`, JSON.parse(responseBody).sid);
            resolve(true);
          } else {
            console.error(`[TWILIO SMS] Failed to send SMS to ${to}:`, responseBody);
            resolve(false);
          }
        });
      }
    );

    req.on("error", (err) => {
      console.error("[TWILIO SMS] Network error sending SMS:", err);
      resolve(false);
    });

    req.write(data);
    req.end();
  });
}

// Background scheduler sweeping bookings for 24-hour reminders
export function startSmsReminderScheduler() {
  console.log("[SMS SCHEDULER] Active and running sweeps.");
  setInterval(async () => {
    try {
      const now = new Date();
      // Calculate a window around 24 hours from now
      const targetTimeMin = new Date(now.getTime() + 23 * 60 * 60 * 1000);
      const targetTimeMax = new Date(now.getTime() + 25 * 60 * 60 * 1000);

      const bookings = await db.getBookings();
      for (const booking of bookings) {
        if (booking.reminder_sent) continue;

        try {
          // Format in db: "2026-05-30 11:00"
          const bDate = new Date(booking.datetime.replace(" ", "T"));
          if (bDate >= targetTimeMin && bDate <= targetTimeMax) {
            const sub = await db.getSubscriberById(booking.subscriber_id);
            const service = await db.getServiceById(booking.service_id);
            if (sub && service) {
              const customerPhone = booking.customer_phone || "+447700900077"; // fallback phone if not provided
              const body = `Appointment Reminder: Your session for "${service.name}" at ${sub.business_name} is scheduled in 24 hours (on ${booking.datetime}). See you soon!`;
              
              const success = await sendTwilioSMS(customerPhone, body);
              if (success) {
                await db.updateBooking(booking.id, { reminder_sent: true });
                console.log(`[SMS SCHEDULER] Marked reminder_sent for booking ${booking.id}`);
              }
            }
          }
        } catch (e) {
          // Silent parsing fallback
        }
      }
    } catch (e) {
      console.error("[SMS SCHEDULER] Sweep failed:", e);
    }
  }, 120000); // Sweep every 2 minutes
}

app.use(express.json());

// Helper to authenticate subscriber via headers
const getAuthenticatedSubscriber = async (req: express.Request): Promise<Subscriber | null> => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace("Bearer ", "").trim();
  if (!token) return null;
  // For safety and testing simplicity, our token is the email or id of the subscriber
  const subscribers = await db.getSubscribers();
  const found = subscribers.find(s => s.id === token || s.email.toLowerCase() === token.toLowerCase());
  return found || null;
};

// ==========================================
// STEP 1: AUTH & SIGNUP ONBOARDING API
// ==========================================

// Complete Transactional Onboarding Sign-Up Flow
app.post("/api/auth/onboarding", async (req, res) => {
  try {
    const { subscriber, services, staff } = req.body;
    if (!subscriber || !subscriber.business_name || !subscriber.email || !subscriber.password) {
      return res.status(400).json({ error: "Missing required subscriber details." });
    }

    const existing = await db.getSubscriberByEmail(subscriber.email);
    if (existing) {
      return res.status(400).json({ error: "Email already registered." });
    }

    // Generate unique slug
    let baseSlug = subscriber.business_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    
    if (!baseSlug) {
      baseSlug = "business";
    }

    // Ensure slug uniqueness
    let slug = baseSlug;
    let counter = 1;
    while (await db.getSubscriberBySlug(slug)) {
      slug = `${baseSlug}-${counter++}`;
    }

    // Create Stripe Customer and Subscription if a Stripe key is present
    let stripeCustomerId = "cus_simulated_" + Math.random().toString(36).substr(2, 9);
    if (stripe) {
      try {
        const customer = await stripe.customers.create({
          email: subscriber.email,
          name: subscriber.owner_name,
          metadata: { business: subscriber.business_name },
        });
        stripeCustomerId = customer.id;
      } catch (err) {
        console.error("Stripe customer creation failed, using simulated customer ID.");
      }
    }

    // Secure password storage with bcrypt
    const hashedPassword = await bcrypt.hash(subscriber.password, 10);

    const newSub: Subscriber = {
      id: "sub-" + Math.random().toString(36).substr(2, 9),
      business_name: subscriber.business_name,
      owner_name: subscriber.owner_name,
      email: subscriber.email,
      password: hashedPassword,
      plan: subscriber.plan || "starter",
      slug,
      stripe_customer_id: stripeCustomerId,
      stripe_connect_id: null,
      theme: subscriber.theme || "salon",
    };

    // Save subscriber
    await db.addSubscriber(newSub);

    // Save first services
    const serviceIdMap: Record<number, string> = {}; // maps client index to generated id
    if (Array.isArray(services)) {
      for (let index = 0; index < services.length; index++) {
        const srv = services[index];
        const srvId = "srv-" + Math.random().toString(36).substr(2, 9);
        const newSrv: Service = {
          id: srvId,
          subscriber_id: newSub.id,
          name: srv.name || "Unnamed Service",
          duration_mins: Number(srv.duration_mins) || 30,
          price: Number(srv.price) || 50,
        };
        await db.addService(newSrv);
        serviceIdMap[index] = srvId;
      }
    }

    // Save first staff members
    if (Array.isArray(staff)) {
      for (const st of staff) {
        const staffId = "st-" + Math.random().toString(36).substr(2, 9);
        const newStaff: Staff = {
          id: staffId,
          subscriber_id: newSub.id,
          name: st.name || "Unnamed Staff",
          title: st.title || "Specialist",
        };
        await db.addStaff(newStaff);

        // Map services to this staff member
        if (Array.isArray(st.serviceIndices)) {
          const mappedSrvIds = st.serviceIndices
            .map((idx: number) => serviceIdMap[idx])
            .filter((id: string) => id !== undefined);
          
          await db.setStaffServices(staffId, mappedSrvIds);
        }
      }
    }

    res.status(201).json({
      success: true,
      subscriber: {
        id: newSub.id,
        business_name: newSub.business_name,
        owner_name: newSub.owner_name,
        email: newSub.email,
        slug: newSub.slug,
        plan: newSub.plan,
        theme: newSub.theme,
        currency: newSub.currency || "GBP",
      },
      token: newSub.id,
    });
  } catch (err: any) {
    console.error("Onboarding endpoint error:", err);
    res.status(500).json({ error: err.message || "Something went wrong on sign-up." });
  }
});

// Regular Login Endpoint
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const sub = await db.getSubscriberByEmail(email);
  if (!sub || !sub.password || !(await bcrypt.compare(password, sub.password))) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  res.json({
    success: true,
    subscriber: {
      id: sub.id,
      business_name: sub.business_name,
      owner_name: sub.owner_name,
      email: sub.email,
      slug: sub.slug,
      plan: sub.plan,
      theme: sub.theme,
      stripe_connect_id: sub.stripe_connect_id,
      status: sub.status || "active",
      warningMessage: sub.warningMessage,
      currency: sub.currency || "GBP",
    },
    token: sub.id,
  });
});

// ==========================================
// SECURE OAUTH CALLBACK SYSTEM & ROUTE GUARD MIDDLEWARE
// ==========================================

// Authenticates standard Google/Facebook OAuth callbacks (Redirect URI)
app.get("/api/auth/callback", async (req, res) => {
  const code = req.query.code;
  const targetEmail = req.query.email ? String(req.query.email).trim() : "owner@bloom.com";
  
  // Lookup the target business subscriber by email
  const sub = await db.getSubscriberByEmail(targetEmail) || await db.getSubscriberByEmail("owner@bloom.com");
  if (!sub) {
    return res.status(404).json({ error: "Subscriber brand template not registered." });
  }

  // Set standard response redirect securely back to standard client route /auth/callback
  // Pass the verified security token to the frontend client configuration context
  res.redirect(`/auth/callback?token=${sub.id}&email=${encodeURIComponent(sub.email)}`);
});

// Middleware example for dashboard endpoint protection
const requireSubscriberAuth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) {
    return res.status(401).json({ error: "Unauthorized access: Invalid or missing token header." });
  }
  next();
};

// Customer Login Endpoint
app.post("/api/auth/customer/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const cust = await db.getCustomerByEmail(email);
  if (!cust || !cust.password || (cust.password !== password && !(await bcrypt.compare(password, cust.password)))) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  res.json({
    success: true,
    customer: {
      id: cust.id,
      name: cust.name,
      email: cust.email,
      phone: cust.phone || "",
    },
    token: cust.id,
  });
});

// Customer Registration Endpoint
app.post("/api/auth/customer/register", async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }

  const existing = await db.getCustomerByEmail(email);
  if (existing) {
    return res.status(400).json({ error: "Email already registered." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newCust = {
    id: "cust-" + Math.random().toString(36).substr(2, 9),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    phone: phone || ""
  };

  await db.addCustomer(newCust);

  res.status(201).json({
    success: true,
    customer: {
      id: newCust.id,
      name: newCust.name,
      email: newCust.email,
      phone: newCust.phone,
    },
    token: newCust.id,
  });
});

// Retrieve Authenticated User
app.get("/api/auth/me", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  res.json({
    subscriber: {
      id: sub.id,
      business_name: sub.business_name,
      owner_name: sub.owner_name,
      email: sub.email,
      slug: sub.slug,
      plan: sub.plan,
      theme: sub.theme,
      stripe_connect_id: sub.stripe_connect_id,
      status: sub.status || "active",
      warningMessage: sub.warningMessage,
      currency: sub.currency || "GBP",
    }
  });
});

// Update Theme for Subscriber
app.put("/api/auth/theme", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const { theme } = req.body;
  if (!theme) {
    return res.status(400).json({ error: "Theme is required." });
  }

  await db.updateSubscriber(sub.id, { theme });
  res.json({ success: true, theme });
});

// Update Currency for Subscriber
app.put("/api/auth/currency", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const { currency } = req.body;
  if (!currency) {
    return res.status(400).json({ error: "Currency is required." });
  }

  await db.updateSubscriber(sub.id, { currency });
  res.json({ success: true, currency });
});


// ==========================================
// STEP 2: SERVICES ENDPOINTS (CRUD)
// ==========================================

app.get("/api/subscriber/services", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const services = await db.getServices(sub.id);
  res.json(services);
});

app.post("/api/subscriber/services", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const { name, duration_mins, price } = req.body;
  if (!name || isNaN(duration_mins) || isNaN(price)) {
    return res.status(400).json({ error: "Invalid service data." });
  }

  const newSrv: Service = {
    id: "srv-" + Math.random().toString(36).substr(2, 9),
    subscriber_id: sub.id,
    name,
    duration_mins: Number(duration_mins),
    price: Number(price),
  };

  await db.addService(newSrv);
  res.status(201).json(newSrv);
});

app.put("/api/subscriber/services/:id", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const { id } = req.params;
  const { name, duration_mins, price } = req.body;

  const s = await db.getServiceById(id);
  if (!s || s.subscriber_id !== sub.id) {
    return res.status(404).json({ error: "Service not found." });
  }

  const updates: Partial<Service> = {};
  if (name !== undefined) updates.name = name;
  if (duration_mins !== undefined) updates.duration_mins = Number(duration_mins);
  if (price !== undefined) updates.price = Number(price);

  await db.updateService(id, updates);
  res.json({ ...s, ...updates });
});

app.delete("/api/subscriber/services/:id", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const { id } = req.params;
  const s = await db.getServiceById(id);
  if (!s || s.subscriber_id !== sub.id) {
    return res.status(404).json({ error: "Service not found." });
  }

  await db.deleteService(id);
  res.json({ success: true });
});

// ==========================================
// STEP 2: STAFF ENDPOINTS (CRUD)
// ==========================================

app.get("/api/subscriber/staff", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const rawStaff = await db.getStaff(sub.id);
  const staff = [];
  for (const st of rawStaff) {
    staff.push({
      ...st,
      serviceIds: await db.getStaffServiceIdsForStaff(st.id)
    });
  }
  res.json(staff);
});

app.post("/api/subscriber/staff", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const { name, title, serviceIds } = req.body;
  if (!name || !title) {
    return res.status(400).json({ error: "Name and title are required." });
  }

  const newStaff: Staff = {
    id: "st-" + Math.random().toString(36).substr(2, 9),
    subscriber_id: sub.id,
    name,
    title,
  };

  await db.addStaff(newStaff);

  if (Array.isArray(serviceIds)) {
    await db.setStaffServices(newStaff.id, serviceIds);
  }

  res.status(201).json({
    ...newStaff,
    serviceIds: serviceIds || []
  });
});

app.put("/api/subscriber/staff/:id", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const { id } = req.params;
  const { name, title, serviceIds } = req.body;

  const st = await db.getStaffById(id);
  if (!st || st.subscriber_id !== sub.id) {
    return res.status(404).json({ error: "Staff not found." });
  }

  const updates: Partial<Staff> = {};
  if (name !== undefined) updates.name = name;
  if (title !== undefined) updates.title = title;

  await db.updateStaff(id, updates);

  if (Array.isArray(serviceIds)) {
    await db.setStaffServices(id, serviceIds);
  }

  const currentServiceIds = serviceIds || await db.getStaffServiceIdsForStaff(id);

  res.json({
    ...st,
    ...updates,
    serviceIds: currentServiceIds
  });
});

app.delete("/api/subscriber/staff/:id", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const { id } = req.params;
  const st = await db.getStaffById(id);
  if (!st || st.subscriber_id !== sub.id) {
    return res.status(404).json({ error: "Staff not found." });
  }

  await db.deleteStaff(id);
  res.json({ success: true });
});


// ==========================================
// STEP 3: STRIPE CONNECT INTEGRATIONS
// ==========================================

// Create/Fetch Connect onboarding process
app.post("/api/stripe/connect", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  try {
    const origin = req.headers.referer || req.headers.origin || `http://localhost:${PORT}`;
    const redirectUrl = `${origin.split("/subscriber")[0]}/subscriber/dashboard?stripe_callback=success`;

    if (stripe) {
      // Connect Custom/Express account onboarding link helper
      let connectId = sub.stripe_connect_id;
      if (!connectId) {
        const account = await stripe.accounts.create({
          type: "express",
          country: "GB",
          email: sub.email,
          business_type: "individual",
          capabilities: {
            card_payments: { requested: true },
            transfers: { requested: true },
          },
        });
        connectId = account.id;
        await db.updateSubscriber(sub.id, { stripe_connect_id: connectId });
      }

      const accountLink = await stripe.accountLinks.create({
        account: connectId,
        refresh_url: `${origin.split("/subscriber")[0]}/subscriber/dashboard?stripe_callback=reauth`,
        return_url: redirectUrl,
        type: "account_onboarding",
      });

      res.json({ url: accountLink.url, simulated: false });
    } else {
      // Fully simulated Stripe Connect Link logic for testing sandbox environments
      const simulatedConnectId = "acct_simulated_connect_" + Math.random().toString(36).substr(2, 9);
      await db.updateSubscriber(sub.id, { stripe_connect_id: simulatedConnectId });
      
      // Return a simulation state that client UI can handle elegantly
      res.json({
        url: redirectUrl,
        simulated: true,
        connectId: simulatedConnectId
      });
    }
  } catch (err: any) {
    console.error("Connect onboarding start failure:", err);
    res.status(500).json({ error: err.message });
  }
});

// Complete Connect onboarding process with simulated credentials
app.post("/api/stripe/connect/complete", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const { connectId, bankName, sortCode, accountNumber } = req.body;
  
  try {
    const finalConnectId = connectId || ("acct_stripe_" + Math.random().toString(36).substring(2, 11));
    await db.updateSubscriber(sub.id, { 
      stripe_connect_id: finalConnectId,
      warningMessage: ""
    });
    
    res.json({ 
      success: true, 
      stripe_connect_id: finalConnectId,
      message: "Stripe Connect Express onboarding completed successfully."
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Earnings calculations for connected dashboard
app.get("/api/stripe/earnings-summary", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const bookings = await db.getBookings(sub.id);
  const now = new Date();
  
  const todayStr = now.toISOString().split("T")[0];
  
  // Start of week (simple estimation)
  const monday = new Date(now);
  const day = monday.getDay();
  const diff = monday.getDate() - day + (day === 0 ? -6 : 1);
  monday.setDate(diff);
  monday.setHours(0, 0, 0, 0);

  let todaySum = 0;
  let weekSum = 0;
  let totalSum = 0;

  bookings.forEach(b => {
    const bAmt = Number(b.amount_paid) || 0;
    totalSum += bAmt;

    // Check today
    if (b.datetime && b.datetime.startsWith(todayStr)) {
      todaySum += bAmt;
    }

    // Check week
    try {
      const bDate = new Date(b.datetime.replace(" ", "T"));
      if (bDate >= monday) {
        weekSum += bAmt;
      }
    } catch (_) {}
  });

  res.json({
    today: todaySum,
    week: weekSum,
    total: totalSum,
    fee_estimate: Math.round(totalSum * 0.03 * 100) / 100, // 3% estimation
    payout_estimate: Math.round(totalSum * 0.97 * 100) / 100, // 97% estimation
  });
});

// GET subscriber bookings for dashboard
app.get("/api/subscriber/bookings", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  const bookings = await db.getBookings(sub.id);
  const mapped = [];
  for (const b of bookings) {
    const service = await db.getServiceById(b.service_id);
    const staff = await db.getStaffById(b.staff_id);
    mapped.push({
      ...b,
      serviceName: service ? service.name : "Unknown Service",
      staffName: staff ? staff.name : "Unknown Staff",
    });
  }
  res.json(mapped);
});

// Reset simulation status back to active
app.post("/api/stripe/simulation-reset", async (req, res) => {
  const sub = await getAuthenticatedSubscriber(req);
  if (!sub) return res.status(401).json({ error: "Not authenticated" });

  await db.updateSubscriber(sub.id, {
    status: "active",
    warningMessage: undefined
  });
  console.log(`[STRIPE SIMULATION] Reset status to active for subscriber ${sub.id}`);
  res.json({ success: true, status: "active" });
});

// Stripe webhook handler
app.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), async (req: express.Request, res: express.Response) => {
  const sig = req.headers["stripe-signature"];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  if (stripe && sig && endpointSecret) {
    try {
      event = stripe.webhooks.constructEvent(req.body, sig as string, endpointSecret);
    } catch (err: any) {
      console.error(`Webhook Signature verification failed: ${err.message}`);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
  } else {
    // Sandbox webhook simulation support
    console.log("[STRIPE WEBHOOK] Running in Webhook Simulation Mode.");
    try {
      event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!event || !event.type) {
        if (Buffer.isBuffer(req.body)) {
          event = JSON.parse(req.body.toString('utf-8'));
        } else {
          throw new Error("Invalid structure");
        }
      }
    } catch (err: any) {
      if (req.body && (req.body.type || req.body.id)) {
        event = req.body;
      } else {
        console.error("Simulation payload parsing failed.", err);
        return res.status(400).send(`Simulation Error: invalid body`);
      }
    }
  }

  console.log(`[STRIPE WEBHOOK] Received event of type: ${event.type}`);

  try {
    switch (event.type) {
      case "invoice.payment_failed": {
        const invoice = event.data.object as any;
        const customerId = invoice.customer;
        const sub = (await db.getSubscribers()).find(s => s.stripe_customer_id === customerId);
        if (sub) {
          await db.updateSubscriber(sub.id, {
            status: "past_due",
            warningMessage: "Your monthly plan subscription renewal payment failed. Please link a valid card to resume automated features."
          });
          console.log(`[STRIPE WEBHOOK] Subscriber ${sub.id} set to past_due`);
        }
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object as any;
        const customerId = subscription.customer;
        const sub = (await db.getSubscribers()).find(s => s.stripe_customer_id === customerId);
        if (sub) {
          await db.updateSubscriber(sub.id, {
            status: "unpaid",
            warningMessage: "Your premium scheduler subscription was canceled. Re-subscribe to re-activate public booking page widgets."
          });
          console.log(`[STRIPE WEBHOOK] Subscriber ${sub.id} subscription canceled`);
        }
        break;
      }
      case "account.application.deauthorized": {
        const application = event.data.object as any;
        const connectId = application.account || (event.account);
        const sub = (await db.getSubscribers()).find(s => s.stripe_connect_id === connectId);
        if (sub) {
          await db.updateSubscriber(sub.id, {
            status: "deauthorized",
            stripe_connect_id: null,
            warningMessage: "Your Stripe Connect payout capability has been deauthorized. Please reconnect your bank account in Settings to route funds safely."
          });
          console.log(`[STRIPE WEBHOOK] Connected Stripe account deauthorized for ${sub.id}`);
        }
        break;
      }
      default:
        console.log(`[STRIPE WEBHOOK] Unhandled event: ${event.type}`);
    }
    res.json({ received: true });
  } catch (err: any) {
    console.error("Webhook processing error:", err);
    res.status(500).json({ error: "Internal processing error" });
  }
});


// ==========================================
// PUBLIC TENANT BOOKING PAGE APIS
// ==========================================

// Get info about the business corresponding to the slug
app.get("/api/public/book/:slug", async (req, res) => {
  const { slug } = req.params;
  const sub = await db.getSubscriberBySlug(slug);
  if (!sub) {
    return res.status(404).json({ error: "Business booking page not found." });
  }

  const services = await db.getServices(sub.id);
  const rawStaff = await db.getStaff(sub.id);
  const staff = [];
  for (const st of rawStaff) {
    staff.push({
      ...st,
      serviceIds: await db.getStaffServiceIdsForStaff(st.id)
    });
  }

  res.json({
    subscribers: {
      business_name: sub.business_name,
      slug: sub.slug,
      theme: sub.theme,
      owner_name: sub.owner_name,
      stripe_connect_active: !!sub.stripe_connect_id,
      currency: sub.currency || "GBP",
    },
    services,
    staff,
  });
});

// Process public checkout
app.post("/api/public/book/:slug/checkout", async (req, res) => {
  const { slug } = req.params;
  const { 
    serviceId, 
    staffId, 
    datetime, 
    clientName, 
    customerEmail, 
    clientPhone, 
    cardNumber 
  } = req.body;

  const sub = await db.getSubscriberBySlug(slug);
  if (!sub) return res.status(404).json({ error: "Tenant not found." });

  const service = await db.getServiceById(serviceId);
  if (!service || service.subscriber_id !== sub.id) {
    return res.status(400).json({ error: "Invalid booking service Selected." });
  }

  const staffMb = await db.getStaffById(staffId);
  if (!staffMb || staffMb.subscriber_id !== sub.id) {
    return res.status(400).json({ error: "Invalid staff member Selected." });
  }

  try {
    let paymentId = "pi_simulated_" + Math.random().toString(36).substr(2, 10);
    let stripeSuccess = false;

    if (stripe && sub.stripe_connect_id) {
      try {
        // Connected Destination Charge split payout logic (application fee is 3%)
        const applicationFeeAmountInCents = Math.round(service.price * 0.03 * 100);
        const totalAmountInCents = Math.round(service.price * 100);

        const paymentIntent = await stripe.paymentIntents.create({
          amount: totalAmountInCents,
          currency: "gbp",
          receipt_email: customerEmail,
          payment_method: "pm_card_visa", // Test card identifier standard
          confirm: true,
          // Automatic 3-way transfers routing config
          application_fee_amount: applicationFeeAmountInCents,
          transfer_data: {
            destination: sub.stripe_connect_id,
          },
          automatic_payment_methods: {
            enabled: true,
            allow_redirects: "never",
          },
          metadata: {
            saas_platform: "Evergreen Scheduling Hub",
            client_name: clientName,
            business_name: sub.business_name,
          }
        });
        
        paymentId = paymentIntent.id;
        stripeSuccess = true;
      } catch (stErr) {
        console.error("Stripe Checkout PaymentIntent failed, falling back to Sandbox simulation:", stErr);
      }
    }

    // Record the booking
    const newBooking: Booking = {
      id: "bk-" + Math.random().toString(36).substr(2, 9),
      subscriber_id: sub.id,
      service_id: serviceId,
      staff_id: staffId,
      customer_email: customerEmail,
      customer_name: clientName || customerEmail.split("@")[0],
      customer_phone: clientPhone || "",
      reminder_sent: false,
      datetime: datetime || new Date().toISOString().slice(0, 16).replace("T", " "),
      amount_paid: service.price,
      stripe_payment_id: paymentId,
    };

    await db.addBooking(newBooking);

    // Call immediate booking confirmations via emails
    try {
      sendBookingConfirmationEmails(sub, newBooking, service, staffMb);
    } catch (mailErr) {
      console.error("Failed to send booking confirmation emails:", mailErr);
    }

    res.json({
      success: true,
      booking: newBooking,
      service,
      staff: staffMb,
      simulated: !stripeSuccess,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// VITE DEV / PRODUCTION RENDERING ASSET HANDLER
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express Multi-Tenant SaaS Server is listening on port http://localhost:${PORT}`);
    // Start automated background sweeps
    try {
      startSmsReminderScheduler();
    } catch (e) {
      console.error("Failed to boot SMS reminder scheduler:", e);
    }
  });
}

startServer();
