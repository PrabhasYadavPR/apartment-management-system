const { query } = require('../config/db');

// Get all 5 amenities
const getAllAmenities = async (req, res, next) => {
  try {
    const amenities = await query('SELECT * FROM amenities ORDER BY id ASC');
    return res.status(200).json({
      success: true,
      data: amenities
    });
  } catch (error) {
    next(error);
  }
};

// Get single amenity by ID
const getAmenityById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rows = await query('SELECT * FROM amenities WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Amenity not found.' });
    }
    return res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// Update Amenity (Admin: price, capacity, rules, is_active)
const updateAmenity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, bookingPrice, capacity, bookingRules, isActive } = req.body;

    const existing = await query('SELECT id FROM amenities WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Amenity not found.' });
    }

    const sql = `
      UPDATE amenities SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        booking_price = COALESCE(?, booking_price),
        capacity = COALESCE(?, capacity),
        booking_rules = COALESCE(?, booking_rules),
        is_active = COALESCE(?, is_active)
      WHERE id = ?
    `;

    await query(sql, [
      name || null,
      description || null,
      bookingPrice !== undefined ? parseFloat(bookingPrice) : null,
      capacity !== undefined ? parseInt(capacity, 10) : null,
      bookingRules || null,
      isActive !== undefined ? (isActive ? 1 : 0) : null,
      id
    ]);

    return res.status(200).json({
      success: true,
      message: 'Amenity settings updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// Get Playground Slots definition
const getPlaygroundSlots = async (req, res, next) => {
  try {
    const slots = await query('SELECT * FROM playground_slots ORDER BY id ASC');
    return res.status(200).json({
      success: true,
      data: slots
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllAmenities,
  getAmenityById,
  updateAmenity,
  getPlaygroundSlots
};
