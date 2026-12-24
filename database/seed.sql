-- ============================================================================
-- APARTMENT MANAGEMENT SYSTEM - SEED DATA
-- Realistic sample data for demonstration and testing:
-- 1 Admin, 5 Owners, 10 Tenants, 12 Apartments, 5 Amenities,
-- Playground Slots, Sample Complaints, Bookings, Bills, and Notifications.
-- Default password for all seed accounts is: Password@123
-- ============================================================================

USE apartment_management;

-- ----------------------------------------------------------------------------
-- 1. ROLES
-- ----------------------------------------------------------------------------
INSERT INTO roles (id, name, description) VALUES
(1, 'admin', 'System Administrator with full management permissions'),
(2, 'owner', 'Apartment Owner with self-occupied or rental management modes'),
(3, 'tenant', 'Apartment Tenant with complaint raising and amenity booking permissions');

-- ----------------------------------------------------------------------------
-- 2. USERS (Bcrypt hash for 'Password@123': $2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W)
-- ----------------------------------------------------------------------------
INSERT INTO users (id, role_id, email, password_hash, full_name, phone, is_verified, is_active) VALUES
-- Admin
(1, 1, 'admin@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Aarav Sharma (Admin)', '+91 98765 43210', 1, 1),

-- Owners (5)
(2, 2, 'rajesh.owner@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Rajesh Kumar', '+91 98111 22334', 1, 1),
(3, 2, 'priya.owner@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Priya Patel', '+91 98222 33445', 1, 1),
(4, 2, 'amit.owner@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Amit Verma', '+91 98333 44556', 1, 1),
(5, 2, 'sunita.owner@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Sunita Rao', '+91 98444 55667', 1, 1),
(6, 2, 'vikram.owner@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Vikram Singh', '+91 98555 66778', 1, 1),

-- Tenants (10)
(7, 3, 'rahul.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Rahul Nair', '+91 97111 11111', 1, 1),
(8, 3, 'sneha.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Sneha Kapoor', '+91 97222 22222', 1, 1),
(9, 3, 'rohan.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Rohan Mehta', '+91 97333 33333', 1, 1),
(10, 3, 'ananya.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Ananya Iyer', '+91 97444 44444', 1, 1),
(11, 3, 'karthik.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Karthik Reddy', '+91 97555 55555', 1, 1),
(12, 3, 'pooja.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Pooja Joshi', '+91 97666 66666', 1, 1),
(13, 3, 'deepak.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Deepak Chopra', '+91 97777 77777', 1, 1),
(14, 3, 'meera.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Meera Menon', '+91 97888 88888', 1, 1),
(15, 3, 'arjun.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Arjun Das', '+91 97999 99999', 1, 1),
(16, 3, 'divya.tenant@greenwood.com', '$2a$10$3euPcmQFCiblsZeEu5s7p.qYm1vKqQ7R76KkU2z9Xq4N3O5Y7Vn2W', 'Divya Kulkarni', '+91 97000 00000', 1, 1);

-- ----------------------------------------------------------------------------
-- 3. APARTMENTS (12 apartments across Block A, B, C)
-- ----------------------------------------------------------------------------
INSERT INTO apartments (id, apartment_number, building_block, floor_number, square_feet, bhk_type, status) VALUES
(1, 'A-101', 'Block A', 1, 1350, '3BHK', 'owner_occupied'),
(2, 'A-102', 'Block A', 1, 1100, '2BHK', 'rented'),
(3, 'A-103', 'Block A', 1, 1100, '2BHK', 'rented'),
(4, 'A-201', 'Block A', 2, 1400, '3BHK', 'vacant'),
(5, 'B-101', 'Block B', 1, 1200, '2BHK', 'rented'),
(6, 'B-102', 'Block B', 1, 1200, '2BHK', 'rented'),
(7, 'B-201', 'Block B', 2, 1600, '3BHK', 'rented'),
(8, 'B-202', 'Block B', 2, 1600, '3BHK', 'rented'),
(9, 'C-101', 'Block C', 1, 1800, '4BHK', 'rented'),
(10, 'C-102', 'Block C', 1, 1800, '4BHK', 'rented'),
(11, 'C-201', 'Block C', 2, 1200, '2BHK', 'rented'),
(12, 'C-202', 'Block C', 2, 2200, 'Penthouse', 'vacant');

-- ----------------------------------------------------------------------------
-- 4. OWNERS (5 owners)
-- Rajesh lives in A-101 (self_occupied)
-- Priya owns A-102 (rental mode)
-- Amit owns B-101 (rental mode)
-- Sunita owns B-201 (rental mode)
-- Vikram owns C-101 (rental mode)
-- ----------------------------------------------------------------------------
INSERT INTO owners (id, user_id, apartment_id, occupancy_mode, emergency_contact, purchase_date) VALUES
(1, 2, 1, 'self_occupied', '+91 98111 99999', '2021-03-15'),
(2, 3, 2, 'rental', '+91 98222 88888', '2020-07-20'),
(3, 4, 5, 'rental', '+91 98333 77777', '2019-11-10'),
(4, 5, 7, 'rental', '+91 98444 66666', '2022-01-05'),
(5, 6, 9, 'rental', '+91 98555 55555', '2021-09-18');

-- ----------------------------------------------------------------------------
-- 5. TENANTS (10 tenants residing in apartments)
-- ----------------------------------------------------------------------------
INSERT INTO tenants (id, user_id, apartment_id, owner_id, lease_start_date, lease_end_date, rent_amount, security_deposit, status, emergency_contact) VALUES
(1, 7, 2, 2, '2025-01-01', '2026-12-31', 25000.00, 50000.00, 'active', '+91 97111 00001'),
(2, 8, 3, 2, '2025-02-01', '2026-01-31', 24000.00, 48000.00, 'active', '+91 97222 00002'),
(3, 9, 5, 3, '2024-06-01', '2026-05-31', 26000.00, 52000.00, 'active', '+91 97333 00003'),
(4, 10, 6, 3, '2024-09-01', '2026-08-31', 27000.00, 54000.00, 'active', '+91 97444 00004'),
(5, 11, 7, 4, '2025-03-01', '2026-02-28', 35000.00, 70000.00, 'active', '+91 97555 00005'),
(6, 12, 8, 4, '2024-11-01', '2026-10-31', 34000.00, 68000.00, 'active', '+91 97666 00006'),
(7, 13, 9, 5, '2025-01-15', '2027-01-14', 42000.00, 84000.00, 'active', '+91 97777 00007'),
(8, 14, 10, 5, '2024-08-01', '2026-07-31', 40000.00, 80000.00, 'active', '+91 97888 00008'),
(9, 15, 11, 3, '2025-04-01', '2026-03-31', 25000.00, 50000.00, 'active', '+91 97999 00009'),
(10, 16, 2, 2, '2023-01-01', '2024-12-31', 22000.00, 44000.00, 'inactive', '+91 97000 00010');

-- ----------------------------------------------------------------------------
-- 6. AMENITIES (Exactly 5 amenities)
-- ----------------------------------------------------------------------------
INSERT INTO amenities (id, name, description, booking_price, capacity, booking_rules, is_active) VALUES
(1, 'Function Hall', 'Grand air-conditioned banquet hall with stage, audio setup, and dining area.', 5000.00, 150, 'Music strictly allowed till 10 PM. Premises must be cleaned post-event. No hazardous decor.', 1),
(2, 'Clubhouse', 'Multi-purpose recreational hall equipped with indoor board games, lounge seating, and TV.', 1500.00, 50, 'Return all sports and games kit. No loud audio or commercial activities.', 1),
(3, 'Playground', 'Outdoor sports turf and playground suitable for football, cricket, and athletic events.', 200.00, 30, 'Only 3 fixed slots daily (Morning 6-10 AM, Afternoon 10 AM-2 PM, Evening 4-8 PM). Sports shoes required.', 1),
(4, 'Gym', 'State-of-the-art fitness center with cardio, weight racks, and conditioning equipment.', 100.00, 25, 'Clean towels mandatory. Sanitize weights and benches after use. Non-marking gym shoes only.', 1),
(5, 'Swimming Pool', 'Semi-Olympic temperature-controlled swimming pool with dedicated kids pool.', 150.00, 20, 'Proper nylon/lycra swimwear required. Children under 12 must be accompanied by adults.', 1);

-- ----------------------------------------------------------------------------
-- 7. PLAYGROUND SLOTS (Fixed 3 slots daily)
-- ----------------------------------------------------------------------------
INSERT INTO playground_slots (id, slot_key, slot_name, start_time, end_time) VALUES
(1, 'morning', 'Morning Slot (6:00 AM – 10:00 AM)', '06:00:00', '10:00:00'),
(2, 'afternoon', 'Afternoon Slot (10:00 AM – 2:00 PM)', '10:00:00', '14:00:00'),
(3, 'evening', 'Evening Slot (4:00 PM – 8:00 PM)', '16:00:00', '20:00:00');

-- ----------------------------------------------------------------------------
-- 8. AMENITY BOOKINGS
-- ----------------------------------------------------------------------------
INSERT INTO amenity_bookings (id, booking_number, amenity_id, user_id, apartment_id, booking_date, playground_slot_id, total_price, status, purpose) VALUES
(1, 'BKG-2026-0001', 3, 7, 2, '2026-11-05', 1, 200.00, 'confirmed', 'Weekend Cricket Match'),
(2, 'BKG-2026-0002', 3, 9, 5, '2026-11-05', 3, 200.00, 'confirmed', 'Evening Football Practice'),
(3, 'BKG-2026-0003', 1, 2, 1, '2026-11-12', NULL, 5000.00, 'confirmed', 'Family Anniversary Dinner'),
(4, 'BKG-2026-0004', 2, 11, 7, '2026-11-08', NULL, 1500.00, 'confirmed', 'Birthday Gathering'),
(5, 'BKG-2026-0005', 4, 13, 9, '2026-11-03', NULL, 100.00, 'completed', 'Personal Fitness Training'),
(6, 'BKG-2026-0006', 5, 8, 3, '2026-11-04', NULL, 150.00, 'confirmed', 'Swimming Session');

-- ----------------------------------------------------------------------------
-- 9. COMPLAINTS (Realistic sample issues across categories and statuses)
-- ----------------------------------------------------------------------------
INSERT INTO complaints (id, complaint_number, user_id, apartment_id, category, title, description, priority, status, assigned_staff, admin_remarks, resolution_details, resolved_at) VALUES
(1, 'CMP-2026-0001', 7, 2, 'Plumbing', 'Kitchen sink leakage under cabinet', 'Water is seeping continuously from the drain pipe joint underneath the sink causing odor.', 'Medium', 'Resolved', 'Ramesh Plumber', 'Pipe joint seal replaced with high grade sealant.', 'Replaced leaky rubber gasket and secured clamp. Tested water flow - zero leakage.', '2026-11-01 14:30:00'),
(2, 'CMP-2026-0002', 9, 5, 'Electrical', 'Circuit breaker tripping in master bedroom', 'Whenever AC and water heater are turned on together, the MCB trips immediately.', 'High', 'In Progress', 'Suresh Electrician', 'Investigating electrical load distribution across bedroom phases.', NULL, NULL),
(3, 'CMP-2026-0003', 11, 7, 'Housekeeping', 'Corridor light fixture broken and dirty floor', 'Light outside apartment 201 is flickering, and construction dust accumulated in hallway.', 'Low', 'Acknowledged', 'Cleaning Crew B', 'Scheduled for maintenance run tomorrow 9 AM.', NULL, NULL),
(4, 'CMP-2026-0004', 13, 9, 'Water supply', 'Low water pressure in 2nd bathroom', 'Water pressure is barely a trickle in the guest shower unit.', 'Medium', 'Submitted', NULL, NULL, NULL, NULL),
(5, 'CMP-2026-0005', 2, 1, 'Security', 'Intercom buzzer not ringing from main gate', 'Security guard cannot ring apartment A-101; visitor calls fail.', 'Emergency', 'Closed', 'Raj Security Tech', 'Wiring checked and intercom unit re-registered on PBX.', 'Re-crimped RJ11 telephone connector at distribution box. Tested and working.', '2026-10-28 17:00:00');

-- ----------------------------------------------------------------------------
-- 10. COMPLAINT UPDATES (Audit Trail)
-- ----------------------------------------------------------------------------
INSERT INTO complaint_updates (complaint_id, updated_by_user_id, previous_status, new_status, comment) VALUES
(1, 1, 'Submitted', 'Acknowledged', 'Complaint received and scheduled with plumber Ramesh.'),
(1, 1, 'Acknowledged', 'In Progress', 'Plumber on site inspecting kitchen plumbing.'),
(1, 1, 'In Progress', 'Resolved', 'Replaced faulty gasket. All leaks stopped.'),
(2, 1, 'Submitted', 'Acknowledged', 'Noted. Dispatched senior electrician Suresh.'),
(2, 1, 'Acknowledged', 'In Progress', 'Electrician testing circuit resistance.'),
(3, 1, 'Submitted', 'Acknowledged', 'Assigned to housekeeping roster for tomorrow morning.'),
(5, 1, 'Submitted', 'In Progress', 'Emergency priority ticket assigned to technical team.'),
(5, 1, 'In Progress', 'Resolved', 'PBX line repaired and intercom tested with resident.'),
(5, 1, 'Resolved', 'Closed', 'Issue closed after resident verbal confirmation.');

-- ----------------------------------------------------------------------------
-- 11. BILLS
-- ----------------------------------------------------------------------------
INSERT INTO bills (id, bill_number, user_id, apartment_id, booking_id, bill_type, title, description, amount, billing_date, due_date, status, paid_at) VALUES
(1, 'INV-2026-0001', 7, 2, 1, 'amenity_booking', 'Playground Reservation - Morning Slot', 'Amenity booking for Playground on 2026-11-05 (6 AM – 10 AM)', 200.00, '2026-11-01', '2026-11-05', 'Paid', '2026-11-01 11:20:00'),
(2, 'INV-2026-0002', 9, 5, 2, 'amenity_booking', 'Playground Reservation - Evening Slot', 'Amenity booking for Playground on 2026-11-05 (4 PM – 8 PM)', 200.00, '2026-11-01', '2026-11-05', 'Pending', NULL),
(3, 'INV-2026-0003', 2, 1, 3, 'amenity_booking', 'Function Hall Booking Charge', 'Function hall reservation fee for 2026-11-12', 5000.00, '2026-11-01', '2026-11-10', 'Paid', '2026-11-02 09:15:00'),
(4, 'INV-2026-0004', 11, 7, 4, 'amenity_booking', 'Clubhouse Booking Charge', 'Clubhouse reservation on 2026-11-08', 1500.00, '2026-11-02', '2026-11-07', 'Pending', NULL),
(5, 'INV-2026-0005', 7, 2, NULL, 'maintenance', 'Monthly Society Maintenance - Nov 2026', 'Society maintenance charge including water, security, and cleaning.', 3500.00, '2026-11-01', '2026-11-15', 'Paid', '2026-11-02 10:00:00'),
(6, 'INV-2026-0006', 9, 5, NULL, 'maintenance', 'Monthly Society Maintenance - Nov 2026', 'Society maintenance charge including water, security, and cleaning.', 3500.00, '2026-11-01', '2026-11-15', 'Pending', NULL),
(7, 'INV-2026-0007', 13, 9, NULL, 'maintenance', 'Monthly Society Maintenance - Oct 2026', 'Overdue society maintenance charge for October 2026.', 3500.00, '2026-10-01', '2026-10-15', 'Overdue', NULL);

-- ----------------------------------------------------------------------------
-- 12. PAYMENTS
-- ----------------------------------------------------------------------------
INSERT INTO payments (id, bill_id, payment_reference, amount, payment_method, payment_date, recorded_by_user_id, remarks) VALUES
(1, 1, 'PAY-TXN-998811', 200.00, 'simulated', '2026-11-01 11:20:00', 1, 'Simulated payment via resident portal'),
(2, 3, 'PAY-TXN-998812', 5000.00, 'upi', '2026-11-02 09:15:00', 1, 'Advance function hall fee received'),
(3, 5, 'PAY-TXN-998813', 3500.00, 'bank_transfer', '2026-11-02 10:00:00', 1, 'November maintenance paid via NEFT');

-- ----------------------------------------------------------------------------
-- 13. NOTIFICATIONS
-- ----------------------------------------------------------------------------
INSERT INTO notifications (id, user_id, title, message, type, link, is_read) VALUES
(1, 7, 'Complaint Resolved', 'Your complaint CMP-2026-0001 (Kitchen sink leakage) has been marked as resolved.', 'success', '/tenant/complaints', 0),
(2, 7, 'Booking Confirmed', 'Playground morning slot on 2026-11-05 is confirmed (Booking BKG-2026-0001).', 'info', '/tenant/amenities', 1),
(3, 9, 'Maintenance Assigned', 'Electrician Suresh assigned to your complaint CMP-2026-0002.', 'info', '/tenant/complaints', 0),
(4, 9, 'New Bill Generated', 'Bill INV-2026-0006 for ₹3500.00 is due on 2026-11-15.', 'warning', '/tenant/bills', 0),
(5, 2, 'Hall Booking Approved', 'Function Hall reservation for 2026-11-12 is confirmed.', 'success', '/owner/bookings', 1);
