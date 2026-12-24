const bcrypt = require('bcryptjs');
const { query, withTransaction } = require('../config/db');
const { sendRegistrationConfirmation } = require('../services/emailService');

/**
 * -------------------------------------------------------------------------
 * ADMIN OWNER MANAGEMENT (CRUD)
 * -------------------------------------------------------------------------
 */

// 1. Get All Owners (with search, filter by mode, apartment details)
const getAllOwners = async (req, res, next) => {
  try {
    const { search, mode, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    let whereClauses = ['u.role_id = 2'];
    let params = [];

    if (search) {
      whereClauses.push('(u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR apt.apartment_number LIKE ?)');
      const pattern = `%${search.trim()}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    if (mode) {
      whereClauses.push('o.occupancy_mode = ?');
      params.push(mode);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const sql = `
      SELECT 
        o.id, o.user_id, o.apartment_id, o.occupancy_mode, o.emergency_contact, o.purchase_date, o.created_at,
        u.full_name, u.email, u.phone, u.is_active, u.is_verified,
        apt.apartment_number, apt.building_block, apt.bhk_type, apt.floor_number, apt.square_feet, apt.status AS apartment_status,
        (SELECT COUNT(*) FROM tenants t WHERE t.owner_id = o.id AND t.status = 'active') AS active_tenants_count
      FROM owners o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN apartments apt ON o.apartment_id = apt.id
      ${whereSql}
      ORDER BY o.id DESC
      LIMIT ? OFFSET ?
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM owners o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN apartments apt ON o.apartment_id = apt.id
      ${whereSql}
    `;

    const owners = await query(sql, [...params, parseInt(limit, 10), offset]);
    const totalCount = await query(countSql, params);

    return res.status(200).json({
      success: true,
      data: owners,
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

// 2. Get Owner by ID (detailed view with apartment & tenants)
const getOwnerById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const sql = `
      SELECT 
        o.*,
        u.full_name, u.email, u.phone, u.is_active, u.is_verified,
        apt.apartment_number, apt.building_block, apt.bhk_type, apt.floor_number, apt.square_feet, apt.status AS apartment_status
      FROM owners o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN apartments apt ON o.apartment_id = apt.id
      WHERE o.id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Owner record not found.' });
    }

    const owner = rows[0];

    // Fetch associated tenants if any
    const tenants = await query(
      `SELECT t.*, u.full_name, u.email, u.phone 
       FROM tenants t 
       JOIN users u ON t.user_id = u.id 
       WHERE t.owner_id = ? 
       ORDER BY t.created_at DESC`,
      [id]
    );

    owner.tenants = tenants;

    return res.status(200).json({
      success: true,
      data: owner
    });
  } catch (error) {
    next(error);
  }
};

// 3. Admin Create Owner
const createOwner = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, apartmentId, occupancyMode, emergencyContact, purchaseDate } = req.body;

    if (!fullName || !email || !password || !apartmentId) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, password, and apartment assignment are required.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check existing email
    const existing = await query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'User with this email already exists.' });
    }

    // Check apartment exists and is not already owned
    const aptCheck = await query('SELECT id, apartment_number FROM apartments WHERE id = ?', [apartmentId]);
    if (aptCheck.length === 0) {
      return res.status(404).json({ success: false, message: 'Selected apartment does not exist.' });
    }

    const existingOwner = await query('SELECT id FROM owners WHERE apartment_id = ?', [apartmentId]);
    if (existingOwner.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Apartment ${aptCheck[0].apartment_number} is already assigned to another owner.`
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const mode = occupancyMode || 'self_occupied';

    const result = await withTransaction(async (conn) => {
      const [uResult] = await conn.execute(
        `INSERT INTO users (role_id, email, password_hash, full_name, phone, is_verified, is_active)
         VALUES (2, ?, ?, ?, ?, 1, 1)`,
        [normalizedEmail, passwordHash, fullName.trim(), phone || null]
      );
      const newUserId = uResult.insertId;

      const [oResult] = await conn.execute(
        `INSERT INTO owners (user_id, apartment_id, occupancy_mode, emergency_contact, purchase_date)
         VALUES (?, ?, ?, ?, ?)`,
        [newUserId, apartmentId, mode, emergencyContact || null, purchaseDate || new Date().toISOString().split('T')[0]]
      );

      const aptStatus = mode === 'self_occupied' ? 'owner_occupied' : 'vacant';
      await conn.execute('UPDATE apartments SET status = ? WHERE id = ?', [aptStatus, apartmentId]);

      return { userId: newUserId, ownerId: oResult.insertId, apartmentNumber: aptCheck[0].apartment_number };
    });

    setImmediate(async () => {
      await sendRegistrationConfirmation({
        to: normalizedEmail,
        name: fullName,
        role: 'owner',
        apartmentNumber: result.apartmentNumber
      });
    });

    return res.status(201).json({
      success: true,
      message: 'Owner created and assigned to apartment successfully.',
      ownerId: result.ownerId
    });
  } catch (error) {
    next(error);
  }
};

// 4. Admin Update Owner
const updateOwner = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, phone, apartmentId, occupancyMode, emergencyContact, purchaseDate, isActive } = req.body;

    const owners = await query('SELECT * FROM owners WHERE id = ?', [id]);
    if (owners.length === 0) {
      return res.status(404).json({ success: false, message: 'Owner not found.' });
    }
    const currentOwner = owners[0];

    await withTransaction(async (conn) => {
      // Update User Record
      if (fullName || phone !== undefined || isActive !== undefined) {
        await conn.execute(
          `UPDATE users SET 
            full_name = COALESCE(?, full_name), 
            phone = COALESCE(?, phone), 
            is_active = COALESCE(?, is_active) 
           WHERE id = ?`,
          [fullName || null, phone || null, isActive !== undefined ? (isActive ? 1 : 0) : null, currentOwner.user_id]
        );
      }

      // If apartment assignment changes
      if (apartmentId && apartmentId !== currentOwner.apartment_id) {
        // Free up previous apartment
        if (currentOwner.apartment_id) {
          await conn.execute("UPDATE apartments SET status = 'vacant' WHERE id = ?", [currentOwner.apartment_id]);
        }
        // Assign new apartment
        const aptStatus = (occupancyMode || currentOwner.occupancy_mode) === 'self_occupied' ? 'owner_occupied' : 'vacant';
        await conn.execute("UPDATE apartments SET status = ? WHERE id = ?", [aptStatus, apartmentId]);
      }

      // Update Owner details
      await conn.execute(
        `UPDATE owners SET 
          apartment_id = COALESCE(?, apartment_id),
          occupancy_mode = COALESCE(?, occupancy_mode),
          emergency_contact = COALESCE(?, emergency_contact),
          purchase_date = COALESCE(?, purchase_date)
         WHERE id = ?`,
        [apartmentId || null, occupancyMode || null, emergencyContact || null, purchaseDate || null, id]
      );
    });

    return res.status(200).json({
      success: true,
      message: 'Owner details updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// 5. Admin Delete / Deactivate Owner
const deleteOwner = async (req, res, next) => {
  try {
    const { id } = req.params;

    const owners = await query('SELECT * FROM owners WHERE id = ?', [id]);
    if (owners.length === 0) {
      return res.status(404).json({ success: false, message: 'Owner record not found.' });
    }
    const owner = owners[0];

    // Check if owner has active tenants
    const tenants = await query("SELECT id FROM tenants WHERE owner_id = ? AND status = 'active'", [id]);
    if (tenants.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete owner with active tenants. Please reassign or terminate tenant leases first.'
      });
    }

    await withTransaction(async (conn) => {
      // Free apartment
      if (owner.apartment_id) {
        await conn.execute("UPDATE apartments SET status = 'vacant' WHERE id = ?", [owner.apartment_id]);
      }
      // Delete user (cascades to owner record)
      await conn.execute('DELETE FROM users WHERE id = ?', [owner.user_id]);
    });

    return res.status(200).json({
      success: true,
      message: 'Owner record and user account removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * -------------------------------------------------------------------------
 * OWNER PORTAL / DASHBOARD METHODS
 * -------------------------------------------------------------------------
 */

// Owner gets their own apartment and occupancy mode
const getOwnerApartment = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const sql = `
      SELECT 
        o.id AS owner_id, o.occupancy_mode, o.emergency_contact, o.purchase_date,
        apt.id AS apartment_id, apt.apartment_number, apt.building_block, apt.floor_number, apt.square_feet, apt.bhk_type, apt.status AS apartment_status
      FROM owners o
      LEFT JOIN apartments apt ON o.apartment_id = apt.id
      WHERE o.user_id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [userId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'No owner profile associated with this account.' });
    }

    return res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// Owner switches mode: 'self_occupied' <-> 'rental'
const switchOccupancyMode = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { newMode } = req.body;

    if (!newMode || !['self_occupied', 'rental'].includes(newMode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mode. Must be either 'self_occupied' or 'rental'."
      });
    }

    const owners = await query('SELECT * FROM owners WHERE user_id = ?', [userId]);
    if (owners.length === 0) {
      return res.status(404).json({ success: false, message: 'Owner profile not found.' });
    }
    const owner = owners[0];

    // If switching to self_occupied, ensure there are no active tenants!
    if (newMode === 'self_occupied') {
      const activeTenants = await query(
        "SELECT id, user_id FROM tenants WHERE owner_id = ? AND status = 'active'",
        [owner.id]
      );
      if (activeTenants.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot switch to Self-Occupied mode while active tenants are residing in the apartment. Please terminate existing tenant leases first.'
        });
      }
    }

    await withTransaction(async (conn) => {
      await conn.execute('UPDATE owners SET occupancy_mode = ? WHERE id = ?', [newMode, owner.id]);

      if (owner.apartment_id) {
        const aptStatus = newMode === 'self_occupied' ? 'owner_occupied' : 'rented';
        await conn.execute('UPDATE apartments SET status = ? WHERE id = ?', [aptStatus, owner.apartment_id]);
      }
    });

    return res.status(200).json({
      success: true,
      message: `Operating mode successfully changed to ${newMode === 'self_occupied' ? 'Self-Occupied' : 'Rental'}.`,
      occupancyMode: newMode
    });
  } catch (error) {
    next(error);
  }
};

// Owner manages their tenants (Rental Mode): Get My Tenants
const getMyTenants = async (req, res, next) => {
  try {
    const ownerId = req.user.owner_id;

    if (!ownerId) {
      return res.status(403).json({ success: false, message: 'You must have an owner profile.' });
    }

    const sql = `
      SELECT 
        t.id, t.user_id, t.apartment_id, t.lease_start_date, t.lease_end_date, t.rent_amount, t.security_deposit, t.status, t.emergency_contact, t.created_at,
        u.full_name, u.email, u.phone, u.is_active,
        apt.apartment_number, apt.building_block
      FROM tenants t
      JOIN users u ON t.user_id = u.id
      JOIN apartments apt ON t.apartment_id = apt.id
      WHERE t.owner_id = ?
      ORDER BY t.status ASC, t.id DESC
    `;

    const tenants = await query(sql, [ownerId]);

    return res.status(200).json({
      success: true,
      data: tenants
    });
  } catch (error) {
    next(error);
  }
};

// Owner creates a new tenant for their apartment
const createTenantByOwner = async (req, res, next) => {
  try {
    const ownerId = req.user.owner_id;
    const apartmentId = req.user.apartment_id;

    if (!ownerId || !apartmentId) {
      return res.status(400).json({
        success: false,
        message: 'Owner is not assigned to an apartment unit.'
      });
    }

    const {
      fullName,
      email,
      password,
      phone,
      leaseStartDate,
      leaseEndDate,
      rentAmount,
      securityDeposit,
      emergencyContact
    } = req.body;

    if (!fullName || !email || !password || !leaseStartDate || !leaseEndDate) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, password, and lease start & end dates are required.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check duplicate user
    const existing = await query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'A user account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await withTransaction(async (conn) => {
      // 1. Create user with tenant role (3)
      const [uResult] = await conn.execute(
        `INSERT INTO users (role_id, email, password_hash, full_name, phone, is_verified, is_active)
         VALUES (3, ?, ?, ?, ?, 1, 1)`,
        [normalizedEmail, passwordHash, fullName.trim(), phone || null]
      );
      const newUserId = uResult.insertId;

      // 2. Create tenant entry
      const [tResult] = await conn.execute(
        `INSERT INTO tenants 
         (user_id, apartment_id, owner_id, lease_start_date, lease_end_date, rent_amount, security_deposit, status, emergency_contact)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
        [
          newUserId,
          apartmentId,
          ownerId,
          leaseStartDate,
          leaseEndDate,
          parseFloat(rentAmount) || 0,
          parseFloat(securityDeposit) || 0,
          emergencyContact || null
        ]
      );

      // 3. Mark apartment status as rented
      await conn.execute("UPDATE apartments SET status = 'rented' WHERE id = ?", [apartmentId]);

      // 4. Ensure owner mode is set to rental
      await conn.execute("UPDATE owners SET occupancy_mode = 'rental' WHERE id = ?", [ownerId]);

      return { tenantId: tResult.insertId, userId: newUserId };
    });

    setImmediate(async () => {
      await sendRegistrationConfirmation({
        to: normalizedEmail,
        name: fullName,
        role: 'tenant',
        apartmentNumber: req.user.apartment_number
      });
    });

    return res.status(201).json({
      success: true,
      message: 'Tenant registered and assigned to your apartment successfully.',
      tenantId: result.tenantId
    });
  } catch (error) {
    next(error);
  }
};

// Owner updates their tenant
const updateTenantByOwner = async (req, res, next) => {
  try {
    const ownerId = req.user.owner_id;
    const { id } = req.params;
    const { fullName, phone, leaseStartDate, leaseEndDate, rentAmount, securityDeposit, status, emergencyContact } = req.body;

    // Verify tenant belongs to this owner
    const tenants = await query('SELECT * FROM tenants WHERE id = ? AND owner_id = ?', [id, ownerId]);
    if (tenants.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found or does not belong to your apartment.'
      });
    }
    const tenant = tenants[0];

    await withTransaction(async (conn) => {
      if (fullName || phone !== undefined) {
        await conn.execute(
          'UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE id = ?',
          [fullName || null, phone || null, tenant.user_id]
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

// Owner deactivates / deletes their tenant
const deleteTenantByOwner = async (req, res, next) => {
  try {
    const ownerId = req.user.owner_id;
    const { id } = req.params;

    const tenants = await query('SELECT * FROM tenants WHERE id = ? AND owner_id = ?', [id, ownerId]);
    if (tenants.length === 0) {
      return res.status(404).json({ success: false, message: 'Tenant record not found.' });
    }
    const tenant = tenants[0];

    // Deactivate tenant instead of hard delete to preserve complaint and payment records
    await withTransaction(async (conn) => {
      await conn.execute("UPDATE tenants SET status = 'inactive' WHERE id = ?", [id]);
      await conn.execute("UPDATE users SET is_active = 0 WHERE id = ?", [tenant.user_id]);
    });

    return res.status(200).json({
      success: true,
      message: 'Tenant deactivated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Owner views complaints filed by tenants in their apartment
const getOwnerTenantComplaints = async (req, res, next) => {
  try {
    const apartmentId = req.user.apartment_id;
    if (!apartmentId) {
      return res.status(200).json({ success: true, data: [] });
    }

    const sql = `
      SELECT 
        c.*,
        u.full_name AS resident_name, u.email AS resident_email,
        apt.apartment_number, apt.building_block
      FROM complaints c
      JOIN users u ON c.user_id = u.id
      JOIN apartments apt ON c.apartment_id = apt.id
      WHERE c.apartment_id = ?
      ORDER BY c.created_at DESC
    `;

    const complaints = await query(sql, [apartmentId]);

    return res.status(200).json({
      success: true,
      data: complaints
    });
  } catch (error) {
    next(error);
  }
};

// Owner views amenity bookings for their apartment
const getOwnerTenantBookings = async (req, res, next) => {
  try {
    const apartmentId = req.user.apartment_id;
    if (!apartmentId) {
      return res.status(200).json({ success: true, data: [] });
    }

    const sql = `
      SELECT 
        b.*,
        a.name AS amenity_name,
        ps.slot_name, ps.start_time, ps.end_time,
        u.full_name AS booked_by_name,
        apt.apartment_number
      FROM amenity_bookings b
      JOIN amenities a ON b.amenity_id = a.id
      LEFT JOIN playground_slots ps ON b.playground_slot_id = ps.id
      JOIN users u ON b.user_id = u.id
      JOIN apartments apt ON b.apartment_id = apt.id
      WHERE b.apartment_id = ?
      ORDER BY b.booking_date DESC, b.id DESC
    `;

    const bookings = await query(sql, [apartmentId]);

    return res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllOwners,
  getOwnerById,
  createOwner,
  updateOwner,
  deleteOwner,
  getOwnerApartment,
  switchOccupancyMode,
  getMyTenants,
  createTenantByOwner,
  updateTenantByOwner,
  deleteTenantByOwner,
  getOwnerTenantComplaints,
  getOwnerTenantBookings
};
