-- LabourConnect Database Schema
-- Skilled Worker Marketplace for India

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer', -- customer, worker, admin
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Customers Table
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Addresses Table
CREATE TABLE IF NOT EXISTS addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    label VARCHAR(50) DEFAULT 'Home', -- Home, Work, Other
    house_no VARCHAR(100) NOT NULL,
    street_area VARCHAR(200) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Service Categories Table
CREATE TABLE IF NOT EXISTS service_categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_name VARCHAR(50),
    icon_url TEXT,
    image_url TEXT,
    badge_text VARCHAR(50),
    starting_price INT NOT NULL DEFAULT 199,
    est_duration VARCHAR(50) DEFAULT '30-60 mins',
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0
);

-- Workers Table
CREATE TABLE IF NOT EXISTS workers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    phone_number VARCHAR(15),
    tagline VARCHAR(150),
    bio TEXT,
    experience_years INT DEFAULT 5,
    rating NUMERIC(2, 1) DEFAULT 4.8,
    reviews_count INT DEFAULT 0,
    completed_jobs INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT TRUE,
    is_available BOOLEAN DEFAULT TRUE,
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    city VARCHAR(100) DEFAULT 'Bangalore',
    base_inspection_fee INT DEFAULT 49,
    min_est_price INT DEFAULT 500,
    max_est_price INT DEFAULT 800,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Worker Skills Table (Many-to-Many with proficiency)
CREATE TABLE IF NOT EXISTS worker_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    worker_id UUID REFERENCES workers(id) ON DELETE CASCADE,
    service_id VARCHAR(50) REFERENCES service_categories(id) ON DELETE CASCADE,
    skill_level VARCHAR(20) DEFAULT 'Expert', -- Expert, Intermediate, Beginner
    is_primary BOOLEAN DEFAULT FALSE,
    UNIQUE(worker_id, service_id)
);

-- Worker Certifications Table
CREATE TABLE IF NOT EXISTS worker_certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    worker_id UUID REFERENCES workers(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    issued_by VARCHAR(100),
    issue_date VARCHAR(50)
);

-- Bookings Table (Core State Machine)
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_code VARCHAR(20) UNIQUE NOT NULL, -- e.g. LC-98274
    customer_id UUID REFERENCES customers(id) ON DELETE RESTRICT,
    worker_id UUID REFERENCES workers(id) ON DELETE RESTRICT,
    service_id VARCHAR(50) REFERENCES service_categories(id),
    address_id UUID REFERENCES addresses(id),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- PENDING, WORKER_NOTIFIED, ACCEPTED, REJECTED, REMATCHING, WORKER_TRAVELLING, WORKER_ARRIVED, WORK_STARTED, WORK_COMPLETED, CANCELLED
    problem_description TEXT NOT NULL,
    ai_assessment JSONB,
    photos TEXT[],
    preferred_date DATE NOT NULL,
    preferred_time_slot VARCHAR(50) NOT NULL,
    urgency VARCHAR(20) DEFAULT 'Standard', -- Standard, Emergency
    booking_fee INT DEFAULT 49,
    min_est_price INT DEFAULT 500,
    max_est_price INT DEFAULT 800,
    final_amount INT,
    eta_minutes INT DEFAULT 15,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Booking Status History Table
CREATE TABLE IF NOT EXISTS booking_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    payment_type VARCHAR(30) NOT NULL, -- BOOKING_FEE (49), FINAL_SETTLEMENT
    amount INT NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- UPI, CARD, NETBANKING, CASH
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SUCCESS', -- SUCCESS, FAILED, PENDING, REFUNDED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES workers(id) ON DELETE CASCADE,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_verified_service BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- BOOKING_UPDATE, PAYMENT, REMATCH, SYSTEM
    link_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
