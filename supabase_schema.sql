-- Supabase PostgreSQL Schema Integration
-- To run this, open your Supabase Dashboard, navigate to the SQL Editor, and execute this script.

-- 1. Create Subscribers Table
CREATE TABLE IF NOT EXISTS subscribers (
    id VARCHAR(255) PRIMARY KEY,
    business_name VARCHAR(255) NOT NULL,
    owner_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    plan VARCHAR(50) DEFAULT 'starter',
    slug VARCHAR(255) UNIQUE NOT NULL,
    stripe_customer_id VARCHAR(255),
    stripe_connect_id VARCHAR(255) DEFAULT NULL,
    theme VARCHAR(50) DEFAULT 'salon',
    status VARCHAR(50) DEFAULT 'active',
    warningMessage TEXT,
    currency VARCHAR(10) DEFAULT 'GBP'
);

-- 2. Create Services Table
CREATE TABLE IF NOT EXISTS services (
    id VARCHAR(255) PRIMARY KEY,
    subscriber_id VARCHAR(255) REFERENCES subscribers(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    duration_mins INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL
);

-- 3. Create Staff Table
CREATE TABLE IF NOT EXISTS staff (
    id VARCHAR(255) PRIMARY KEY,
    subscriber_id VARCHAR(255) REFERENCES subscribers(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL
);

-- 4. Create Staff Services (Junction Table for Many-to-Many Relationship)
CREATE TABLE IF NOT EXISTS staff_services (
    staff_id VARCHAR(255) REFERENCES staff(id) ON DELETE CASCADE,
    service_id VARCHAR(255) REFERENCES services(id) ON DELETE CASCADE,
    PRIMARY KEY (staff_id, service_id)
);

-- 5. Create Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(255) PRIMARY KEY,
    subscriber_id VARCHAR(255) REFERENCES subscribers(id) ON DELETE CASCADE,
    service_id VARCHAR(255) REFERENCES services(id) ON DELETE CASCADE,
    staff_id VARCHAR(255) REFERENCES staff(id) ON DELETE CASCADE,
    customer_email VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255),
    customer_phone VARCHAR(255),
    reminder_sent BOOLEAN DEFAULT FALSE,
    datetime VARCHAR(255) NOT NULL,
    amount_paid DECIMAL(10, 2) NOT NULL,
    stripe_payment_id VARCHAR(255)
);

-- 6. Create Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    phone VARCHAR(255)
);

-- OPTIONAL: Add standard default onboarding records (simulation records if needed)
INSERT INTO subscribers (id, business_name, owner_name, email, password, plan, slug, stripe_customer_id, stripe_connect_id, theme, status, warningMessage, currency)
VALUES (
    'sub-demo',
    'Bloom Salon',
    'Olivia Flowers',
    'owner@bloom.com',
    '$2a$10$wI5f66g5xofI7D.vM3fTce9N0L6a7eE1/XnL7Xl8VvXoAun43xJ3G', -- Default hashed 'owner123'
    'starter',
    'bloom-salon',
    'cus_simulated_bloom',
    'acct_simulated_connect_bloom',
    'luxury',
    'active',
    NULL,
    'GBP'
) ON CONFLICT DO NOTHING;

INSERT INTO services (id, subscriber_id, name, duration_mins, price)
VALUES 
    ('srv-haircut', 'sub-demo', 'Signature Haircut & Style', 45, 65.00),
    ('srv-coloring', 'sub-demo', 'Balayage Deluxe & Treatment', 120, 140.00),
    ('srv-blowdry', 'sub-demo', 'Express Blow Dry & Shine', 30, 35.00)
ON CONFLICT DO NOTHING;

INSERT INTO staff (id, subscriber_id, name, title)
VALUES 
    ('st-olivia', 'sub-demo', 'Olivia Flowers', 'Creative Director & Master Stylist'),
    ('st-marcus', 'sub-demo', 'Marcus Vance', 'Senior Stylist')
ON CONFLICT DO NOTHING;

INSERT INTO staff_services (staff_id, service_id)
VALUES 
    ('st-olivia', 'srv-haircut'),
    ('st-olivia', 'srv-coloring'),
    ('st-marcus', 'srv-haircut'),
    ('st-marcus', 'srv-blowdry')
ON CONFLICT DO NOTHING;

INSERT INTO customers (id, name, email, password, phone)
VALUES (
    'cust-demo',
    'Julianne Vance',
    'guest@gmail.com',
    '$2a$10$7Z8Z/4gEeeR4H/T8d8zD8u9fC6s2eR1/8nN6T7l8VvXoAun43xJ3G', -- Default hashed 'client123'
    '+44 7911 123456'
) ON CONFLICT DO NOTHING;
