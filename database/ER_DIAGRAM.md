# Apartment Management System - Entity Relationship (ER) Diagram

This document illustrates the normalized relational database architecture designed for the Apartment Management System, adhering strictly to Boyce-Codd Normal Form (BCNF) principles with referential integrity, cascading actions, and specialized uniqueness constraints.

---

## 1. Visual ER Diagram (Mermaid)

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"
    USERS ||--o| OWNERS : "extends (is-a)"
    USERS ||--o| TENANTS : "extends (is-a)"
    APARTMENTS ||--o| OWNERS : "owned by"
    APARTMENTS ||--o{ TENANTS : "leased to"
    OWNERS ||--o{ TENANTS : "rents to"
    
    USERS ||--o{ AMENITY_BOOKINGS : "books"
    AMENITIES ||--o{ AMENITY_BOOKINGS : "booked in"
    PLAYGROUND_SLOTS ||--o{ AMENITY_BOOKINGS : "scheduled slot"
    APARTMENTS ||--o{ AMENITY_BOOKINGS : "billed to"

    USERS ||--o{ COMPLAINTS : "files"
    APARTMENTS ||--o{ COMPLAINTS : "location"
    COMPLAINTS ||--o{ COMPLAINT_UPDATES : "audit log"
    USERS ||--o{ COMPLAINT_UPDATES : "updated by"

    USERS ||--o{ BILLS : "billed to"
    APARTMENTS ||--o{ BILLS : "associated unit"
    AMENITY_BOOKINGS ||--o| BILLS : "generates invoice"
    BILLS ||--o{ PAYMENTS : "receipts"
    USERS ||--o{ PAYMENTS : "recorded by"

    USERS ||--o{ NOTIFICATIONS : "receives"

    ROLES {
        int id PK
        string name UK
        string description
    }

    USERS {
        int id PK
        int role_id FK
        string email UK
        string password_hash
        string full_name
        string phone
        string avatar_url
        string google_id UK
        boolean is_verified
        boolean is_active
        string reset_token
        datetime reset_token_expires
        timestamp created_at
    }

    APARTMENTS {
        int id PK
        string apartment_number UK
        string building_block
        int floor_number
        int square_feet
        enum bhk_type
        enum status
    }

    OWNERS {
        int id PK
        int user_id FK,UK
        int apartment_id FK,UK
        enum occupancy_mode
        string emergency_contact
        date purchase_date
    }

    TENANTS {
        int id PK
        int user_id FK,UK
        int apartment_id FK
        int owner_id FK
        date lease_start_date
        date lease_end_date
        decimal rent_amount
        decimal security_deposit
        enum status
        string emergency_contact
    }

    AMENITIES {
        int id PK
        string name UK
        text description
        decimal booking_price
        int capacity
        text booking_rules
        boolean is_active
    }

    PLAYGROUND_SLOTS {
        int id PK
        string slot_key UK
        string slot_name
        time start_time
        time end_time
    }

    AMENITY_BOOKINGS {
        int id PK
        string booking_number UK
        int amenity_id FK
        int user_id FK
        int apartment_id FK
        date booking_date
        int playground_slot_id FK
        decimal total_price
        enum status
        string purpose
    }

    COMPLAINTS {
        int id PK
        string complaint_number UK
        int user_id FK
        int apartment_id FK
        enum category
        string title
        text description
        string attachment_url
        enum priority
        enum status
        string assigned_staff
        text admin_remarks
        text resolution_details
        datetime resolved_at
    }

    COMPLAINT_UPDATES {
        int id PK
        int complaint_id FK
        int updated_by_user_id FK
        string previous_status
        string new_status
        text comment
        timestamp created_at
    }

    BILLS {
        int id PK
        string bill_number UK
        int user_id FK
        int apartment_id FK
        int booking_id FK
        enum bill_type
        string title
        text description
        decimal amount
        date billing_date
        date due_date
        enum status
        datetime paid_at
    }

    PAYMENTS {
        int id PK
        int bill_id FK
        string payment_reference UK
        decimal amount
        enum payment_method
        datetime payment_date
        int recorded_by_user_id FK
        string remarks
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        string title
        text message
        enum type
        string link
        boolean is_read
        timestamp created_at
    }
```

---

## 2. Relational Schema & Cardinality Details

| Source Entity | Relationship | Target Entity | Cardinality | Business Rule |
| :--- | :--- | :--- | :--- | :--- |
| `roles` | classifies | `users` | 1 to Many | Each user has exactly 1 role (Admin, Owner, or Tenant). |
| `users` | specializes | `owners` | 1 to 1 (Optional) | An owner profile extends a user account. |
| `users` | specializes | `tenants` | 1 to 1 (Optional) | A tenant profile extends a user account. |
| `apartments` | owned by | `owners` | 1 to 1 (Optional) | An apartment can have at most one registered primary owner. |
| `owners` | leases to | `tenants` | 1 to Many | An owner can lease out an apartment to registered tenants. |
| `apartments` | houses | `tenants` | 1 to Many | An apartment can have active/past tenants. |
| `amenities` | reserved in | `amenity_bookings` | 1 to Many | Amenities (Gym, Pool, Clubhouse, Function Hall, Playground) accept reservations. |
| `playground_slots`| books | `amenity_bookings` | 1 to Many | Playground requires one of 3 explicit slots (Morning, Afternoon, Evening). |
| `users` | registers | `amenity_bookings` | 1 to Many | Owners or tenants book amenities. |
| `complaints` | logged for | `apartments` | 1 to Many | Every complaint is tied to a specific unit and user. |
| `complaints` | tracked in | `complaint_updates` | 1 to Many | Complete audit log for status transitions. |
| `bills` | invoiced to | `users` | 1 to Many | Bills for maintenance and amenity bookings. |
| `bills` | paid via | `payments` | 1 to Many | Each bill can have payment transaction records. |

---

## 3. Strict Concurrency & Anti-Double-Booking Guarantee

For the **Playground**, double-booking is prevented simultaneously at two architectural layers:
1. **Database Constraint Layer**:
   ```sql
   UNIQUE KEY uq_playground_slot_daily (amenity_id, booking_date, playground_slot_id)
   ```
   Any concurrent transaction attempting to insert the same slot on the same date will fail with MySQL Error `1062 (23000): Duplicate entry`.
2. **Backend Transaction Layer**:
   Bookings execute inside an `ISOLATION LEVEL SERIALIZABLE` or `SELECT ... FOR UPDATE` MySQL transaction ensuring validation before insertion.
