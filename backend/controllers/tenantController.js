const { query, withTransaction } = require('../config/db');

/**
 * -------------------------------------------------------------------------
 * ADMIN TENANT MANAGEMENT
 * -------------------------------------------------------------------------
 */

// 1. Get All Tenants (with search, filter by status, apartment, owner)
const getAllTenants = async (req, res, next) => {
  try {
    const { search, status, apartmentId, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    let whereClauses = ['u.role_id = 3'];
    let params = [];

    if (search) {
      whereClauses.push('(u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR apt.apartment_number LIKE ?)');
      const pattern = `%${search.trim()}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    if (status) {
      whereClauses.push('t.status = ?');
      params.push(status);
    }

    if (apartmentId) {
      whereClauses.push('t.apartment_id = ?');
      params.push(apartmentId);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const sql = `
      SELECT 
        t.id, t.user_id, t.apartment_id, t.owner_id, t.lease_start_date, t.lease_end_date,
        t.rent_amount, t.security_deposit, t.status, t.emergency_contact, t.created_at,
        u.full_name, u.email, u.phone, u.is_active, u.is_verified,
        apt.apartment_number, apt.building_block, apt.bhk_type,
        owner_u.full_name AS owner_name, owner_u.email AS owner_email, owner_u.phone AS owner_phone
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN apartments apt ON t.apartment_id = apt.id
      JOIN owners o ON t.owner_id = o.id
      JOIN users owner_u ON o.user_id = owner_u.id
      ${whereSql}
      ORDER BY t.id DESC
      LIMIT ? OFFSET ?
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN apartments apt ON t.apartment_id = apt.id
      ${whereSql}
    `;

    const tenants = await query(sql, [...params, parseInt(limit, 10), offset]);
    const totalCount = await query(countSql, params);

    return res.status(200).json({
      success: true,
      data: tenants,
      pagination: {
        total: totalCount[0].total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalPages: Math.ceil(totalCount[0].total / parseInt(limit, 10))
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get Tenant by ID (full details with complaints and bookings)
const getTenantById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const sql = `
      SELECT 
        t.*,
        u.full_name, u.email, u.phone, u.is_active, u.is_verified,
        apt.apartment_number, apt.building_block, apt.floor_number, apt.square_feet, apt.bhk_type,
        owner_u.full_name AS owner_name, owner_u.email AS owner_email, owner_u.phone AS owner_phone
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN apartments apt ON t.apartment_id = apt.id
      JOIN owners o ON t.owner_id = o.id
      JOIN users owner_u ON o.user_id = owner_u.id
      WHERE t.id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Tenant record not found.' });
    }

    const tenant = rows[0];

    // Fetch tenant's complaints
    tenant.complaints = await query(
      'SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC',
      [tenant.user_id]
    );

    // Fetch tenant's bookings
    tenant.bookings = await query(
      `SELECT b.*, a.name AS amenity_name, ps.slot_name 
       FROM amenity_bookings b 
       JOIN amenities a ON b.amenity_id = a.id 
       LEFT JOIN playground_slots ps ON b.playground_slot_id = ps.id
       WHERE b.user_id = ? 
       ORDER BY b.booking_date DESC`,
      [tenant.user_id]
    );

    return res.status(200).json({
      success: true,
      data: tenant
    });
  } catch (error) {
    next(error);
  }
};

// 3. Admin Update Tenant
const updateTenant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, phone, leaseStartDate, leaseEndDate, rentAmount, securityDeposit, status, emergencyContact } = req.body;

    const tenants = await query('SELECT * FROM tenants WHERE id = ?', [id]);
    if (tenants.length === 0) {
      return res.status(404).json({ success: false, message: 'Tenant not found.' });
    }
    const currentTenant = tenants[0];

    await withTransaction(async (conn) => {
      if (fullName || phone !== undefined) {
        await conn.execute(
          'UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE id = ?',
          [fullName || null, phone || null, currentTenant.user_id]
        );
      }

      await conn.execute(
        `UPDATE tenants SET 
          lease_start_date = COALESCE(?, lease_start_date),
          lease_end_date = COALESCE(?, lease_end_date),
          rent_amount = COALESCE(?, rent_amount),
          security_deposit = COALESCE(?, security_deposit),
          status = COALESCE(?, status),
          emergency_contact = COALESCE(?, emergency_contact)
         WHERE id = ?`,
        [leaseStartDate || null, leaseEndDate || null, rentAmount || null, securityDeposit || null, status || null, emergencyContact || null, id]
      );
    });

    return res.status(200).json({
      success: true,
      message: 'Tenant details updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// 4. Admin Deactivate Tenant
const deleteTenant = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tenants = await query('SELECT * FROM tenants WHERE id = ?', [id]);
    if (tenants.length === 0) {
      return res.status(404).json({ success: false, message: 'Tenant record not found.' });
    }
    const tenant = tenants[0];

    await withTransaction(async (conn) => {
      await conn.execute("UPDATE tenants SET status = 'inactive' WHERE id = ?", [id]);
      await conn.execute('UPDATE users SET is_active = 0 WHERE id = ?', [tenant.user_id]);
    });

    return res.status(200).json({
      success: true,
      message: 'Tenant marked as inactive successfully.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * -------------------------------------------------------------------------
 * TENANT PORTAL SPECIFIC ENDPOINTS
 * -------------------------------------------------------------------------
 */

// Tenant fetches their assigned apartment & owner details
const getTenantApartmentAndOwner = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const sql = `
      SELECT 
        t.id AS tenant_id, t.lease_start_date, t.lease_end_date, t.rent_amount, t.security_deposit, t.status AS lease_status,
        apt.id AS apartment_id, apt.apartment_number, apt.building_block, apt.floor_number, apt.bhk_type, apt.square_feet,
        owner_u.full_name AS owner_name, owner_u.email AS owner_email, owner_u.phone AS owner_phone
      FROM tenants t
      JOIN apartments apt ON t.apartment_id = apt.id
      JOIN owners o ON t.owner_id = o.id
      JOIN users owner_u ON o.user_id = owner_u.id
      WHERE t.user_id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [userId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'No tenant lease record found for this account.' });
    }

    return res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
  getTenantApartmentAndOwner
};
