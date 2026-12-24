const { query } = require('../config/db');

/**
 * Admin Dashboard Statistics & Visualizations Data
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    // 1. KPI Stats
    const [ownersCount] = await query('SELECT COUNT(*) AS total FROM owners');
    const [tenantsCount] = await query("SELECT COUNT(*) AS total FROM tenants WHERE status = 'active'");
    const [apartmentsStats] = await query(`
      SELECT 
        COUNT(*) AS total_apartments,
        SUM(CASE WHEN status != 'vacant' THEN 1 ELSE 0 END) AS occupied_apartments,
        SUM(CASE WHEN status = 'vacant' THEN 1 ELSE 0 END) AS vacant_apartments
      FROM apartments
    `);

    const [complaintStats] = await query(`
      SELECT 
        COUNT(*) AS total_complaints,
        SUM(CASE WHEN status IN ('Submitted', 'Acknowledged', 'In Progress') THEN 1 ELSE 0 END) AS pending_complaints,
        SUM(CASE WHEN status IN ('Resolved', 'Closed') THEN 1 ELSE 0 END) AS completed_complaints
      FROM complaints
    `);

    const [bookingStats] = await query("SELECT COUNT(*) AS total_bookings FROM amenity_bookings WHERE status != 'cancelled'");

    const [revenueStats] = await query(`
      SELECT 
        COALESCE(SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END), 0) AS total_revenue,
        COALESCE(SUM(CASE WHEN status IN ('Pending', 'Overdue') THEN amount ELSE 0 END), 0) AS outstanding_payments
      FROM bills
    `);

    // 2. Monthly Revenue Data (Last 6 months)
    const monthlyRevenue = await query(`
      SELECT 
        DATE_FORMAT(paid_at, '%b %Y') AS month,
        DATE_FORMAT(paid_at, '%Y-%m') AS sort_key,
        COALESCE(SUM(amount), 0) AS revenue
      FROM bills
      WHERE status = 'Paid' AND paid_at IS NOT NULL
      GROUP BY month, sort_key
      ORDER BY sort_key ASC
      LIMIT 6
    `);

    // 3. Complaint Status Pie Distribution
    const complaintDistribution = await query(`
      SELECT 
        status, 
        COUNT(*) AS count 
      FROM complaints 
      GROUP BY status
    `);

    // 4. Amenity Booking Distribution
    const amenityDistribution = await query(`
      SELECT 
        a.name AS amenity_name,
        COUNT(b.id) AS bookings_count,
        COALESCE(SUM(b.total_price), 0) AS total_amount
      FROM amenities a
      LEFT JOIN amenity_bookings b ON a.id = b.amenity_id AND b.status != 'cancelled'
      GROUP BY a.id, a.name
      ORDER BY bookings_count DESC
    `);

    // 5. Apartment Occupancy Statistics
    const occupancyStats = await query(`
      SELECT 
        status, 
        COUNT(*) AS count 
      FROM apartments 
      GROUP BY status
    `);

    // 6. Monthly Complaint Trends
    const complaintTrends = await query(`
      SELECT 
        DATE_FORMAT(created_at, '%b %Y') AS month,
        DATE_FORMAT(created_at, '%Y-%m') AS sort_key,
        COUNT(*) AS count
      FROM complaints
      GROUP BY month, sort_key
      ORDER BY sort_key ASC
      LIMIT 6
    `);

    // 7. Recent System Activity
    const recentActivity = await query(`
      (SELECT 'complaint' AS type, complaint_number AS ref, title AS description, created_at FROM complaints)
      UNION ALL
      (SELECT 'booking' AS type, booking_number AS ref, purpose AS description, created_at FROM amenity_bookings)
      UNION ALL
      (SELECT 'bill' AS type, bill_number AS ref, title AS description, created_at FROM bills)
      ORDER BY created_at DESC
      LIMIT 8
    `);

    // 8. Recent Complaints with Priority & Apartment
    const recentComplaints = await query(`
      SELECT c.*, apt.apartment_number, u.full_name AS resident_name
      FROM complaints c
      JOIN apartments apt ON c.apartment_id = apt.id
      JOIN users u ON c.user_id = u.id
      ORDER BY c.created_at DESC
      LIMIT 15
    `);

    return res.status(200).json({
      success: true,
      stats: {
        totalOwners: ownersCount.total || 0,
        totalTenants: tenantsCount.total || 0,
        totalOccupiedApartments: apartmentsStats.occupied_apartments || 0,
        totalVacantApartments: apartmentsStats.vacant_apartments || 0,
        totalApartments: apartmentsStats.total_apartments || 0,
        totalComplaints: complaintStats.total_complaints || 0,
        pendingComplaints: complaintStats.pending_complaints || 0,
        completedComplaints: complaintStats.completed_complaints || 0,
        totalBookings: bookingStats.total_bookings || 0,
        totalRevenue: parseFloat(revenueStats.total_revenue) || 0,
        outstandingPayments: parseFloat(revenueStats.outstanding_payments) || 0
      },
      charts: {
        monthlyRevenue: monthlyRevenue.length > 0 ? monthlyRevenue : [{ month: 'Current', revenue: parseFloat(revenueStats.total_revenue) || 0 }],
        complaintDistribution,
        amenityDistribution,
        occupancyStats,
        complaintTrends
      },
      recentActivity,
      recentComplaints
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner Dashboard Data
 */
const getOwnerDashboard = async (req, res, next) => {
  try {
    const ownerId = req.user.owner_id;
    const apartmentId = req.user.apartment_id;

    if (!ownerId) {
      return res.status(403).json({ success: false, message: 'Owner profile not found.' });
    }

    const [ownerData] = await query(
      `SELECT o.*, apt.apartment_number, apt.building_block, apt.bhk_type, apt.status AS apartment_status
       FROM owners o
       LEFT JOIN apartments apt ON o.apartment_id = apt.id
       WHERE o.id = ?`,
      [ownerId]
    );

    // Active tenants count (for rental mode)
    const [tenantCount] = await query(
      "SELECT COUNT(*) AS total FROM tenants WHERE owner_id = ? AND status = 'active'",
      [ownerId]
    );

    // Complaints count for this apartment
    const [complaintStats] = await query(
      `SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status IN ('Submitted', 'Acknowledged', 'In Progress') THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status IN ('Resolved', 'Closed') THEN 1 ELSE 0 END) AS resolved
       FROM complaints 
       WHERE apartment_id = ?`,
      [apartmentId || 0]
    );

    // Bookings count
    const [bookingStats] = await query(
      "SELECT COUNT(*) AS total FROM amenity_bookings WHERE apartment_id = ? AND status != 'cancelled'",
      [apartmentId || 0]
    );

    // Bills count & unpaid sum
    const [billStats] = await query(
      `SELECT 
        COUNT(*) AS total_bills,
        COALESCE(SUM(CASE WHEN status IN ('Pending', 'Overdue') THEN amount ELSE 0 END), 0) AS outstanding_amount
       FROM bills 
       WHERE apartment_id = ?`,
      [apartmentId || 0]
    );

    // Recent 15 complaints for dashboard list & priority filtering
    const recentComplaints = await query(
      `SELECT c.*, u.full_name AS resident_name 
       FROM complaints c 
       JOIN users u ON c.user_id = u.id 
       WHERE c.apartment_id = ? 
       ORDER BY c.created_at DESC 
       LIMIT 15`,
      [apartmentId || 0]
    );

    // Recent 5 bookings
    const recentBookings = await query(
      `SELECT b.*, a.name AS amenity_name, ps.slot_name 
       FROM amenity_bookings b 
       JOIN amenities a ON b.amenity_id = a.id 
       LEFT JOIN playground_slots ps ON b.playground_slot_id = ps.id
       WHERE b.apartment_id = ? 
       ORDER BY b.booking_date DESC 
       LIMIT 5`,
      [apartmentId || 0]
    );

    return res.status(200).json({
      success: true,
      owner: ownerData,
      stats: {
        activeTenants: tenantCount.total || 0,
        totalComplaints: complaintStats.total || 0,
        pendingComplaints: complaintStats.pending || 0,
        resolvedComplaints: complaintStats.resolved || 0,
        totalBookings: bookingStats.total || 0,
        outstandingAmount: parseFloat(billStats.outstanding_amount) || 0
      },
      recentComplaints,
      recentBookings
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Tenant Dashboard Data
 */
const getTenantDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const apartmentId = req.user.apartment_id;

    // Tenant and Apartment Info
    const tenantInfo = await query(
      `SELECT 
        t.*, 
        apt.apartment_number, apt.building_block, apt.bhk_type,
        owner_u.full_name AS owner_name, owner_u.email AS owner_email, owner_u.phone AS owner_phone
       FROM tenants t
       JOIN apartments apt ON t.apartment_id = apt.id
       JOIN owners o ON t.owner_id = o.id
       JOIN users owner_u ON o.user_id = owner_u.id
       WHERE t.user_id = ?
       LIMIT 1`,
      [userId]
    );

    // Complaint stats
    const [complaintStats] = await query(
      `SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status IN ('Submitted', 'Acknowledged', 'In Progress') THEN 1 ELSE 0 END) AS active_complaints,
        SUM(CASE WHEN status IN ('Resolved', 'Closed') THEN 1 ELSE 0 END) AS completed_complaints
       FROM complaints 
       WHERE user_id = ?`,
      [userId]
    );

    // Complaint category breakdown
    const complaintDistribution = await query(
      `SELECT status, COUNT(*) AS count FROM complaints WHERE user_id = ? GROUP BY status`,
      [userId]
    );

    // Upcoming bookings (confirmed & date >= today)
    const upcomingBookings = await query(
      `SELECT 
        b.*, 
        a.name AS amenity_name, 
        ps.slot_name, ps.start_time, ps.end_time 
       FROM amenity_bookings b 
       JOIN amenities a ON b.amenity_id = a.id 
       LEFT JOIN playground_slots ps ON b.playground_slot_id = ps.id
       WHERE b.user_id = ? AND b.status = 'confirmed' AND b.booking_date >= CURDATE()
       ORDER BY b.booking_date ASC 
       LIMIT 5`,
      [userId]
    );

    // Pending & total bills
    const [billStats] = await query(
      `SELECT 
        COUNT(*) AS total_bills,
        SUM(CASE WHEN status IN ('Pending', 'Overdue') THEN 1 ELSE 0 END) AS pending_bills_count,
        COALESCE(SUM(CASE WHEN status IN ('Pending', 'Overdue') THEN amount ELSE 0 END), 0) AS total_outstanding
       FROM bills 
       WHERE user_id = ?`,
      [userId]
    );

    // Recent 5 activities
    const recentActivities = await query(
      `SELECT c.id, c.complaint_number AS ref, c.title, c.status, c.created_at, 'complaint' AS type
       FROM complaints c
       WHERE c.user_id = ?
       UNION ALL
       SELECT b.id, b.booking_number AS ref, a.name AS title, b.status, b.created_at, 'booking' AS type
       FROM amenity_bookings b
       JOIN amenities a ON b.amenity_id = a.id
       WHERE b.user_id = ?
       ORDER BY created_at DESC
       LIMIT 6`,
      [userId, userId]
    );

    // Recent 15 complaints for resident dashboard list & priority filtering
    const recentComplaints = await query(
      `SELECT c.*, apt.apartment_number
       FROM complaints c
       JOIN apartments apt ON c.apartment_id = apt.id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC
       LIMIT 15`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      tenant: tenantInfo[0] || null,
      stats: {
        activeComplaints: complaintStats.active_complaints || 0,
        completedComplaints: complaintStats.completed_complaints || 0,
        totalComplaints: complaintStats.total || 0,
        upcomingBookingsCount: upcomingBookings.length,
        pendingBillsCount: billStats.pending_bills_count || 0,
        totalOutstanding: parseFloat(billStats.total_outstanding) || 0
      },
      charts: {
        complaintDistribution
      },
      upcomingBookings,
      recentActivities,
      recentComplaints
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getOwnerDashboard,
  getTenantDashboard
};
