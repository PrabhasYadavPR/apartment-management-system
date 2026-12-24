# Apartment Management System - API Documentation

The backend exposes a RESTful JSON API organized around resource endpoints. All protected routes require a valid JSON Web Token (JWT) sent via the `Authorization: Bearer <token>` header.

**Base URL**: `http://localhost:5000/api`

---

## 1. Authentication & User Profile (`/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Sign in with email and password (supports role tab verification). |
| `POST` | `/auth/google` | Public | Authenticate with Google OAuth 2.0 credential / email. |
| `POST` | `/auth/register/owner` | Public | Validated self-registration for flat owners. |
| `POST` | `/auth/register/tenant` | Public | Validated self-registration for tenants. |
| `POST` | `/auth/forgot-password` | Public | Send password reset token to user email. |
| `POST` | `/auth/reset-password` | Public | Reset password using valid email token. |
| `GET` | `/auth/me` | Authenticated | Retrieve authenticated user profile with active role & unit data. |
| `PUT` | `/auth/profile` | Authenticated | Update full name, phone number, or password. |

---

## 2. Owner Operations (`/owners`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/owners` | Admin | List all registered owners with pagination, search, and mode filter. |
| `GET` | `/owners/:id` | Admin | Retrieve owner details and associated leased tenants. |
| `POST` | `/owners` | Admin | Create a new owner and assign an apartment unit. |
| `PUT` | `/owners/:id` | Admin | Update owner profile or apartment assignment. |
| `DELETE` | `/owners/:id` | Admin | Remove/deactivate an owner profile (frees assigned unit). |
| `GET` | `/owners/me/apartment` | Owner | Retrieve owner's assigned apartment details and mode. |
| `POST` | `/owners/me/switch-mode`| Owner | Switch between `self_occupied` and `rental` mode. |
| `GET` | `/owners/me/tenants` | Owner | List tenants residing in owner's leased apartment. |
| `POST` | `/owners/me/tenants` | Owner | Add a new tenant lease to owner's flat. |
| `PUT` | `/owners/me/tenants/:id` | Owner | Update tenant lease terms or status. |
| `DELETE` | `/owners/me/tenants/:id` | Owner | Deactivate tenant lease. |
| `GET` | `/owners/me/complaints`| Owner | View maintenance complaints for owner's flat. |
| `GET` | `/owners/me/bookings` | Owner | View amenity reservations for owner's flat. |

---

## 3. Tenant Operations (`/tenants`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/tenants` | Admin | List all tenants across apartments with filters. |
| `GET` | `/tenants/:id` | Admin | Detailed tenant profile with complaints and bookings history. |
| `PUT` | `/tenants/:id` | Admin | Update tenant lease parameters or emergency contact. |
| `DELETE` | `/tenants/:id` | Admin | Deactivate a tenant lease. |
| `GET` | `/tenants/me/apartment`| Tenant | Retrieve tenant's leased flat and landlord (owner) contact. |

---

## 4. Apartments Master (`/apartments`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/apartments/available` | Public | List available vacant units or rentable flats. |
| `GET` | `/apartments` | Authenticated | List all apartments across blocks with occupancy status. |
| `GET` | `/apartments/:id` | Authenticated | Get single apartment specifications and occupant history. |
| `POST` | `/apartments` | Admin | Create a new apartment unit in the inventory. |
| `PUT` | `/apartments/:id` | Admin | Update unit specs (square footage, floor, layout). |
| `DELETE` | `/apartments/:id` | Admin | Delete an apartment unit (requires unit to be vacant). |

---

## 5. Amenities & Playground Slots (`/amenities`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/amenities` | Public | List all 5 amenities (Hall, Clubhouse, Playground, Gym, Pool). |
| `GET` | `/amenities/playground-slots` | Public | List fixed daily playground slots (Morning, Afternoon, Evening). |
| `GET` | `/amenities/:id` | Public | Get amenity rules, pricing, and capacity limit. |
| `PUT` | `/amenities/:id` | Admin | Update booking price, capacity, guidelines, or active status. |

---

## 6. Amenity Reservations (`/bookings`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/bookings/check-availability` | Authenticated | Check date availability; returns availability of 3 playground slots. |
| `POST` | `/bookings` | Authenticated | Reserve an amenity with strict concurrency check & auto-bill generation. |
| `GET` | `/bookings` | Authenticated | List bookings (Admin: all, Owner: apartment, Tenant: own). |
| `GET` | `/bookings/:id` | Authenticated | Get booking confirmation details. |
| `POST` | `/bookings/:id/cancel` | Authenticated | Cancel a booking and void unpaid bill. |

---

## 7. Complaints Management (`/complaints`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/complaints` | Authenticated | Log a maintenance request with optional photo attachment. |
| `GET` | `/complaints` | Authenticated | List complaints (Admin: all, Owner: flat, Tenant: own). |
| `GET` | `/complaints/:id` | Authenticated | Get complaint details and full update audit timeline. |
| `PUT` | `/complaints/:id` | Admin | Update status (`Submitted`, `Acknowledged`, `In Progress`, `Resolved`, `Closed`), assign staff, add remarks. |

---

## 8. Billing & Payments (`/bills`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/bills` | Authenticated | List bills with filters for status and category. |
| `GET` | `/bills/:id` | Authenticated | View invoice breakdown and payments. |
| `POST` | `/bills` | Admin | Issue a custom maintenance or utility bill. |
| `POST` | `/bills/:id/pay` | Authenticated | Mark as Paid (simulated payment settlement). |

---

## 9. Dashboard Analytics (`/dashboard`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/admin` | Admin | 10 KPI statistics, revenue chart, complaint distribution, occupancy stats. |
| `GET` | `/dashboard/owner` | Owner | Mode stats, tenant counts, apartment dues, recent tickets. |
| `GET` | `/dashboard/tenant` | Tenant | Apartment details, landlord info, active tickets, upcoming bookings. |

---

## 10. PDF Generation & Streaming (`/pdf`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/pdf/complaint/:id` | Authenticated | Download signed Complaint Resolution Report PDF (after resolution). |
| `GET` | `/pdf/booking/:id` | Authenticated | Download Amenity Booking Confirmation Pass PDF. |
| `GET` | `/pdf/bill/:id` | Authenticated | Download Official Tax Invoice & Payment Receipt PDF. |
