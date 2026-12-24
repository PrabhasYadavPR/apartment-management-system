# Greenwood Heights - Enterprise Apartment Management System

A full-stack, production-grade **Apartment Management System** developed for an engineering college Database Management Systems (DBMS) project. The application features three distinct user roles (**Admin**, **Owner**, and **Tenant**), robust MySQL database normalization, concurrency-safe amenity reservations, real-time ticket tracking, automated billing, and downloadable PDF generation.

---

## 1. Technology Stack

### Frontend:
- **Framework**: React.js with Vite
- **Language**: JavaScript (ES6+)
- **Styling**: Tailwind CSS (with light & dark theme support)
- **Animations**: Framer Motion (page transitions, card hovers, modal springs)
- **Visualizations**: Recharts (Monthly Revenue graph, Complaint Status pie chart, Amenity distribution, Occupancy donut, Monthly trends)
- **Icons**: Lucide React
- **HTTP Client**: Axios with JWT Bearer interceptor & error handling
- **Routing**: React Router DOM (protected role-based routes)

### Backend:
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL 8.0+ with `mysql2/promise` connection pooling
- **Security**: JSON Web Tokens (JWT), bcryptjs password hashing
- **File Uploads**: Multer (disk storage with MIME/size validation)
- **PDF Generation**: PDFKit (official Complaint Resolution Reports, Amenity Passes, and Tax Invoices)
- **Email Engine**: Nodemailer with SMTP / Brevo / Resend support and built-in safe local simulation fallback

---

## 2. Default Seed Credentials (All Roles)

Default Password for all seeded accounts: **`Password@123`**

| Role | Email | Password | Assigned Unit & Mode |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@greenwood.com` | `Password@123` | System Administrator (Full Access) |
| **Owner (Self-Occupied)** | `rajesh.owner@greenwood.com` | `Password@123` | Unit A-101 (Self-Occupied Mode) |
| **Owner (Rental Mode)** | `priya.owner@greenwood.com` | `Password@123` | Unit A-102 (Rental Mode, 2 Leases) |
| **Owner (Rental Mode)** | `amit.owner@greenwood.com` | `Password@123` | Unit B-101 (Rental Mode) |
| **Tenant** | `rahul.tenant@greenwood.com` | `Password@123` | Unit A-102 (Leased from Priya) |
| **Tenant** | `sneha.tenant@greenwood.com` | `Password@123` | Unit A-103 (Leased from Priya) |
| **Tenant** | `rohan.tenant@greenwood.com` | `Password@123` | Unit B-101 (Leased from Amit) |

> **Pro Tip**: The Login screen includes one-click **"Demo Seed Quick-Fill"** buttons to instantaneously fill in credentials for testing.

---

## 3. Database Schema & Architecture

The database is strictly normalized (Boyce-Codd Normal Form) and comprises 13 interconnected tables:

1. **`roles`**: Authorization categories (`admin`, `owner`, `tenant`).
2. **`users`**: Centralized authentication identity supporting bcrypt and Google OAuth.
3. **`apartments`**: Master inventory of 12+ flat units across Blocks A, B, and C with occupancy status.
4. **`owners`**: Flat owners linked to apartments, supporting `self_occupied` and `rental` modes.
5. **`tenants`**: Registered tenants leased to flats with rent amounts, deposits, and dates.
6. **`amenities`**: Exactly 5 amenities: Function Hall, Clubhouse, Playground, Gym, Swimming Pool.
7. **`playground_slots`**: Fixed 3 slots daily (Morning 6-10 AM, Afternoon 10 AM-2 PM, Evening 4-8 PM).
8. **`amenity_bookings`**: Reservations with database constraints preventing double bookings.
9. **`complaints`**: Service requests with categories, priority, technician, and remarks.
10. **`complaint_updates`**: Audit log history of every ticket status transition.
11. **`bills`**: Invoices issued for maintenance and amenity bookings.
12. **`payments`**: Payment transaction receipts (supports simulation).
13. **`notifications`**: In-app resident notification center.

Refer to [`database/ER_DIAGRAM.md`](./database/ER_DIAGRAM.md) for the complete Mermaid entity-relationship diagram and foreign key constraints.

---

## 4. Playground 3-Slot Concurrency & Double-Booking Prevention

For the **Playground**, exactly 3 non-overlapping daily slots are available:
- **Morning Slot**: 6:00 AM – 10:00 AM
- **Afternoon Slot**: 10:00 AM – 2:00 PM
- **Evening Slot**: 4:00 PM – 8:00 PM

Double-booking is prevented simultaneously at two architectural layers:
1. **Database Constraint Layer**:
   ```sql
   UNIQUE KEY uq_playground_slot_daily (amenity_id, booking_date, playground_slot_id)
   ```
   Any concurrent duplicate insert is rejected with MySQL Error 1062 (Duplicate entry).
2. **Backend Transaction Layer**:
   Reservations execute inside a managed MySQL transaction with row-level locks (`SELECT ... FOR UPDATE`), dynamically disabling already-booked slots on the frontend in real time.

---

## 5. Quick Start & Setup Instructions

### Prerequisites:
- Node.js (v18+ recommended)
- MySQL Server (v8.0+ running on port 3306)

### Step 1: Clone or Open Project
```bash
git clone https://github.com/PrabhasYadavPR/apartment-management-system.git
cd apartment-management-system
```

### Step 2: Database Initialization (Automated)
Ensure your MySQL server is running on `localhost:3306`. If your MySQL root user has a password, update `backend/.env`:
```env
DB_PASSWORD=your_mysql_password
```
Run the automated database schema & seed importer:
```bash
cd backend
npm run db:init
```
*(Alternatively, manually import `database/schema.sql` followed by `database/seed.sql` into MySQL Workbench or phpMyAdmin).*

### Step 3: Run Backend Server
```bash
cd backend
npm install
npm run dev
```
Backend API will start at: `http://localhost:5000/api`

### Step 4: Run React Frontend
In a separate terminal window:
```bash
cd frontend
npm install
npm run dev
```
Frontend portal will start at: `http://localhost:5173`

---

## 6. Role-Based Features Overview

### A. Admin Portal (`/admin`)
- **Dashboard**: 10 key metric cards (revenue, occupancy, tickets, dues) and 5 interactive Recharts.
- **Owner Management**: Complete CRUD on owners, assign apartments, and view occupancy mode.
- **Tenant Management**: Search tenants, inspect active leases, and review history.
- **Apartment Management**: Inventory of units, BHK specs, and floor levels.
- **Amenity Management**: Configure booking fees, rules, capacity, and playground slots.
- **Complaint Management**: Acknowledge tickets, assign personnel, update status, add remarks, and generate resolution PDFs.
- **Billing Management**: Issue invoices, track overdue dues, simulate payment, and download PDF receipts.

### B. Owner Portal (`/owner`)
- **Dual Operating Modes**:
  - **Self-Occupied Mode**: Direct access to raise complaints, reserve amenities, and view bills.
  - **Rental Mode**: Complete CRUD operations to register and manage tenants residing in their flat.
- **Mode Switching**: Enforces business logic (cannot switch to Self-Occupied while active tenants reside in the flat).

### C. Tenant Portal (`/tenant`)
- **Dashboard**: Displays flat number, landlord contact details, active complaints, upcoming bookings, and bills.
- **Complaint Logging**: Category dropdown (Plumbing, Electrical, Housekeeping, Security, Water, Other), priority, file/photo upload.
- **Amenity Reservations**: Interactive slot picker with live availability and instant invoice generation.
- **Invoices**: View breakdown, mark paid via simulated payment, and download official PDF tax invoices.

---

## 7. PDF Generation

Built using `pdfkit`:
1. **Complaint Resolution Report**: Available once a ticket reaches `Resolved` or `Closed` status. Contains technician sign-off and repair notes.
2. **Amenity Booking Pass**: Official digital entry pass with reference code and facility rules.
3. **Tax Invoice & Payment Receipt**: Breakdown of charges, due date, resident information, and settlement stamp.

---

## 8. Documentation References
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [Entity-Relationship Diagram](./database/ER_DIAGRAM.md)
- [Google OAuth Setup Guide](./docs/GOOGLE_OAUTH_SETUP.md)
- [Email Service Setup Guide](./docs/EMAIL_SETUP.md)
