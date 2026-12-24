-- ============================================================================
-- APARTMENT MANAGEMENT SYSTEM - DATABASE SCHEMA (MySQL 8.0+)
-- Complete normalized relational database schema with referential integrity,
-- strict constraints, indexes, and triggers.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS apartment_management;
USE apartment_management;

-- Drop tables in reverse foreign key order for clean recreation if needed
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bills;
DROP TABLE IF EXISTS complaint_updates;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS amenity_bookings;
DROP TABLE IF EXISTS playground_slots;
DROP TABLE IF EXISTS amenities;
DROP TABLE IF EXISTS tenants;
DROP TABLE IF EXISTS owners;
DROP TABLE IF EXISTS apartments;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;

-- ----------------------------------------------------------------------------
-- 1. ROLES TABLE
-- Defines user authorization levels: admin, owner, tenant
-- ----------------------------------------------------------------------------
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. USERS TABLE
-- Centralized authentication table supporting JWT, bcrypt, and Google OAuth
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NULL,
    avatar_url VARCHAR(255) NULL,
    google_id VARCHAR(120) UNIQUE NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    reset_token VARCHAR(255) NULL,
    reset_token_expires DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_google ON users(google_id);

-- ----------------------------------------------------------------------------
-- 3. APARTMENTS TABLE
-- Master apartment units with block, floor, square footage, and occupancy status
-- ----------------------------------------------------------------------------
CREATE TABLE apartments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    apartment_number VARCHAR(20) NOT NULL UNIQUE,
    building_block VARCHAR(50) NOT NULL,
    floor_number INT NOT NULL,
    square_feet INT DEFAULT 1200,
    bhk_type ENUM('1BHK', '2BHK', '3BHK', '4BHK', 'Penthouse') DEFAULT '2BHK',
    status ENUM('vacant', 'owner_occupied', 'rented') DEFAULT 'vacant',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_apartments_status ON apartments(status);
CREATE INDEX idx_apartments_block ON apartments(building_block);

-- ----------------------------------------------------------------------------
-- 4. OWNERS TABLE
-- Extended entity for flat owners, linking user to assigned apartment
-- Supports two operating modes: 'self_occupied' and 'rental'
-- ----------------------------------------------------------------------------
CREATE TABLE owners (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    apartment_id INT UNIQUE NULL,
    occupancy_mode ENUM('self_occupied', 'rental') DEFAULT 'self_occupied',
    emergency_contact VARCHAR(50) NULL,
    purchase_date DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_owners_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_owners_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_owners_apartment ON owners(apartment_id);
CREATE INDEX idx_owners_mode ON owners(occupancy_mode);

-- ----------------------------------------------------------------------------
-- 5. TENANTS TABLE
-- Extended entity for tenants residing in apartments leased from owners
-- ----------------------------------------------------------------------------
CREATE TABLE tenants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    apartment_id INT NOT NULL,
    owner_id INT NOT NULL,
    lease_start_date DATE NOT NULL,
    lease_end_date DATE NOT NULL,
    rent_amount DECIMAL(10,2) DEFAULT 0.00,
    security_deposit DECIMAL(10,2) DEFAULT 0.00,
    status ENUM('active', 'inactive') DEFAULT 'active',
    emergency_contact VARCHAR(50) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tenants_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_tenants_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_tenants_owner FOREIGN KEY (owner_id) REFERENCES owners(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_tenants_apartment ON tenants(apartment_id);
CREATE INDEX idx_tenants_owner ON tenants(owner_id);
CREATE INDEX idx_tenants_status ON tenants(status);

-- ----------------------------------------------------------------------------
-- 6. AMENITIES TABLE
-- Exactly 5 amenities: Function Hall, Clubhouse, Playground, Gym, Swimming Pool
-- ----------------------------------------------------------------------------
CREATE TABLE amenities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    booking_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    capacity INT NOT NULL DEFAULT 1,
    booking_rules TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. PLAYGROUND SLOTS TABLE
-- Fixed 3 slots per day: Morning (6-10 AM), Afternoon (10 AM-2 PM), Evening (4-8 PM)
-- ----------------------------------------------------------------------------
CREATE TABLE playground_slots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slot_key VARCHAR(20) NOT NULL UNIQUE,
    slot_name VARCHAR(50) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. AMENITY BOOKINGS TABLE
-- Handles reservations. Prevents double bookings via unique constraints & transactions.
-- ----------------------------------------------------------------------------
CREATE TABLE amenity_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_number VARCHAR(30) NOT NULL UNIQUE,
    amenity_id INT NOT NULL,
    user_id INT NOT NULL,
    apartment_id INT NOT NULL,
    booking_date DATE NOT NULL,
    playground_slot_id INT NULL,
    total_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status ENUM('confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
    purpose VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_amenity FOREIGN KEY (amenity_id) REFERENCES amenities(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_slot FOREIGN KEY (playground_slot_id) REFERENCES playground_slots(id) ON DELETE RESTRICT,
    -- Prevent duplicate playground slot booking on the same date:
    UNIQUE KEY uq_playground_slot_daily (amenity_id, booking_date, playground_slot_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_bookings_date ON amenity_bookings(booking_date);
CREATE INDEX idx_bookings_user ON amenity_bookings(user_id);
CREATE INDEX idx_bookings_status ON amenity_bookings(status);

-- ----------------------------------------------------------------------------
-- 9. COMPLAINTS TABLE
-- Maintenance tickets with status life-cycle, priority, photo attachment, and staff assignment
-- ----------------------------------------------------------------------------
CREATE TABLE complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_number VARCHAR(30) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    apartment_id INT NOT NULL,
    category ENUM('Plumbing', 'Electrical', 'Housekeeping', 'Security', 'Water supply', 'Other maintenance issues') NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    attachment_url VARCHAR(255) NULL,
    priority ENUM('Low', 'Medium', 'High', 'Emergency') DEFAULT 'Medium',
    status ENUM('Submitted', 'Acknowledged', 'In Progress', 'Resolved', 'Closed') DEFAULT 'Submitted',
    assigned_staff VARCHAR(100) NULL,
    admin_remarks TEXT NULL,
    resolution_details TEXT NULL,
    resolved_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_complaints_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_priority ON complaints(priority);
CREATE INDEX idx_complaints_user ON complaints(user_id);
CREATE INDEX idx_complaints_apartment ON complaints(apartment_id);

-- ----------------------------------------------------------------------------
-- 10. COMPLAINT UPDATES (Audit Trail)
-- Logs status transitions and remarks
-- ----------------------------------------------------------------------------
CREATE TABLE complaint_updates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    updated_by_user_id INT NOT NULL,
    previous_status VARCHAR(50) NULL,
    new_status VARCHAR(50) NOT NULL,
    comment TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cupdates_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    CONSTRAINT fk_cupdates_user FOREIGN KEY (updated_by_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_cupdates_complaint ON complaint_updates(complaint_id);

-- ----------------------------------------------------------------------------
-- 11. BILLS TABLE
-- Invoices generated for amenity reservations, monthly maintenance, or utilities
-- ----------------------------------------------------------------------------
CREATE TABLE bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bill_number VARCHAR(30) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    apartment_id INT NOT NULL,
    booking_id INT NULL,
    bill_type ENUM('amenity_booking', 'maintenance', 'utility', 'other') DEFAULT 'amenity_booking',
    title VARCHAR(150) NOT NULL,
    description TEXT NULL,
    amount DECIMAL(10,2) NOT NULL,
    billing_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('Pending', 'Paid', 'Overdue', 'Cancelled') DEFAULT 'Pending',
    paid_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bills_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bills_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bills_booking FOREIGN KEY (booking_id) REFERENCES amenity_bookings(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_bills_user ON bills(user_id);
CREATE INDEX idx_bills_apartment ON bills(apartment_id);
CREATE INDEX idx_bills_status ON bills(status);

-- ----------------------------------------------------------------------------
-- 12. PAYMENTS TABLE
-- Recorded payments (simulation or receipt)
-- ----------------------------------------------------------------------------
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bill_id INT NOT NULL,
    payment_reference VARCHAR(100) NOT NULL UNIQUE,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'upi', 'bank_transfer', 'simulated') DEFAULT 'simulated',
    payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    recorded_by_user_id INT NOT NULL,
    remarks VARCHAR(255) NULL,
    CONSTRAINT fk_payments_bill FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_user FOREIGN KEY (recorded_by_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_payments_bill ON payments(bill_id);

-- ----------------------------------------------------------------------------
-- 13. NOTIFICATIONS TABLE
-- Real-time notification center for in-app alerts (complaints, bills, bookings)
-- ----------------------------------------------------------------------------
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'success', 'warning', 'danger') DEFAULT 'info',
    link VARCHAR(255) NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
