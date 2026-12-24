const { query } = require('../config/db');

// Get all apartments with occupant and owner details
const getAllApartments = async (req, res, next) => {
  try {
    const { status, block, search } = req.query;

    let where = [];
    let params = [];

    if (status) {
      where.push('apt.status = ?');
      params.push(status);
    }
    if (block) {
      where.push('apt.building_block = ?');
      params.push(block);
    }
    if (search) {
      where.push('(apt.apartment_number LIKE ? OR apt.building_block LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const sql = `
      SELECT 
        apt.*,
        o.id AS owner_id, o.occupancy_mode,
        owner_u.full_name AS owner_name, owner_u.email AS owner_email, owner_u.phone AS owner_phone,
        (SELECT COUNT(*) FROM tenants t WHERE t.apartment_id = apt.id AND t.status = 'active') AS active_tenants_count
      FROM apartments apt
      LEFT JOIN owners o ON o.apartment_id = apt.id
      LEFT JOIN users owner_u ON o.user_id = owner_u.id
      ${whereSql}
      ORDER BY apt.building_block ASC, apt.floor_number ASC, apt.apartment_number ASC
    `;

    const apartments = await query(sql, params);

    return res.status(200).json({
      success: true,
      data: apartments
    });
  } catch (error) {
    next(error);
  }
};

// Get single apartment by ID
const getApartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const sql = `
      SELECT 
        apt.*,
        o.id AS owner_id, o.occupancy_mode,
        owner_u.full_name AS owner_name, owner_u.email AS owner_email, owner_u.phone AS owner_phone
      FROM apartments apt
      LEFT JOIN owners o ON o.apartment_id = apt.id
      LEFT JOIN users owner_u ON o.user_id = owner_u.id
      WHERE apt.id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Apartment unit not found.' });
    }

    const apartment = rows[0];

    // Fetch tenant history
    apartment.tenants = await query(
      `SELECT t.*, u.full_name, u.email, u.phone 
       FROM tenants t 
       JOIN users u ON t.user_id = u.id 
       WHERE t.apartment_id = ? 
       ORDER BY t.lease_start_date DESC`,
      [id]
    );

    return res.status(200).json({
      success: true,
      data: apartment
    });
  } catch (error) {
    next(error);
  }
};

// Create new apartment (Admin)
const createApartment = async (req, res, next) => {
  try {
    const { apartmentNumber, buildingBlock, floorNumber, squareFeet, bhkType } = req.body;

    if (!apartmentNumber || !buildingBlock || !floorNumber) {
      return res.status(400).json({
        success: false,
        message: 'Apartment number, building block, and floor number are required.'
      });
    }

    // Check duplicate
    const existing = await query('SELECT id FROM apartments WHERE apartment_number = ?', [apartmentNumber.trim()]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: `Apartment number ${apartmentNumber} already exists in the system.`
      });
    }

    const sql = `
      INSERT INTO apartments (apartment_number, building_block, floor_number, square_feet, bhk_type, status)
      VALUES (?, ?, ?, ?, ?, 'vacant')
    `;

    const result = await query(sql, [
      apartmentNumber.trim().toUpperCase(),
      buildingBlock.trim(),
      parseInt(floorNumber, 10),
      parseInt(squareFeet, 10) || 1200,
      bhkType || '2BHK'
    ]);

    return res.status(201).json({
      success: true,
      message: 'Apartment unit added successfully.',
      apartmentId: result.insertId
    });
  } catch (error) {
    next(error);
  }
};

// Update apartment
const updateApartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { apartmentNumber, buildingBlock, floorNumber, squareFeet, bhkType, status } = req.body;

    const existing = await query('SELECT * FROM apartments WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Apartment not found.' });
    }

    const sql = `
      UPDATE apartments SET
        apartment_number = COALESCE(?, apartment_number),
        building_block = COALESCE(?, building_block),
        floor_number = COALESCE(?, floor_number),
        square_feet = COALESCE(?, square_feet),
        bhk_type = COALESCE(?, bhk_type),
        status = COALESCE(?, status)
      WHERE id = ?
    `;

    await query(sql, [
      apartmentNumber ? apartmentNumber.trim().toUpperCase() : null,
      buildingBlock || null,
      floorNumber ? parseInt(floorNumber, 10) : null,
      squareFeet ? parseInt(squareFeet, 10) : null,
      bhkType || null,
      status || null,
      id
    ]);

    return res.status(200).json({
      success: true,
      message: 'Apartment details updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Delete apartment
const deleteApartment = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if owned or occupied
    const owners = await query('SELECT id FROM owners WHERE apartment_id = ?', [id]);
    if (owners.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete an apartment that has an assigned owner. Unassign the owner first.'
      });
    }

    const tenants = await query("SELECT id FROM tenants WHERE apartment_id = ? AND status = 'active'", [id]);
    if (tenants.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete an apartment with active leases.'
      });
    }

    await query('DELETE FROM apartments WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Apartment unit removed successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Get vacant or available apartments for registration
const getAvailableApartments = async (req, res, next) => {
  try {
    const { forRole } = req.query; // 'owner' or 'tenant'

    let sql;
    if (forRole === 'owner') {
      // Apartments without an owner
      sql = `
        SELECT apt.id, apt.apartment_number, apt.building_block, apt.bhk_type, apt.floor_number 
        FROM apartments apt
        LEFT JOIN owners o ON o.apartment_id = apt.id
        WHERE o.id IS NULL
        ORDER BY apt.apartment_number ASC
      `;
    } else {
      // Apartments with an owner who has rental mode or vacant units
      sql = `
        SELECT apt.id, apt.apartment_number, apt.building_block, apt.bhk_type, o.id AS owner_id, u.full_name AS owner_name
        FROM apartments apt
        JOIN owners o ON o.apartment_id = apt.id
        JOIN users u ON o.user_id = u.id
        WHERE o.occupancy_mode = 'rental'
        ORDER BY apt.apartment_number ASC
      `;
    }

    const apartments = await query(sql);

    return res.status(200).json({
      success: true,
      data: apartments
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllApartments,
  getApartmentById,
  createApartment,
  updateApartment,
  deleteApartment,
  getAvailableApartments
};
