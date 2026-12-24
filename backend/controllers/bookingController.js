const { query, withTransaction } = require('../config/db');
const { createBookingWithValidation } = require('../services/bookingService');

/**
 * Check Availability for an Amenity on a Specific Date
 * For Playground: returns 3 slots (Morning, Afternoon, Evening) with available boolean.
 */
const checkAvailability = async (req, res, next) => {
  try {
    const { amenityId, date } = req.query;

    if (!amenityId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Amenity ID and booking date are required.'
      });
    }

    const amenities = await query('SELECT * FROM amenities WHERE id = ?', [amenityId]);
    if (amenities.length === 0) {
      return res.status(404).json({ success: false, message: 'Amenity not found.' });
    }
    const amenity = amenities[0];

    const isPlayground = amenity.name.toLowerCase().includes('playground') || parseInt(amenityId, 10) === 3;

    if (isPlayground) {
      // Fetch all 3 slots
      const slots = await query('SELECT * FROM playground_slots ORDER BY id ASC');

      // Fetch existing non-cancelled bookings for this date
      const bookedSlots = await query(
        `SELECT playground_slot_id, id, booking_number, user_id 
         FROM amenity_bookings 
         WHERE amenity_id = ? AND booking_date = ? AND status != 'cancelled'`,
        [amenityId, date]
      );

      const bookedSlotIds = new Set(bookedSlots.map(b => b.playground_slot_id));

      const slotsWithStatus = slots.map(slot => ({
        ...slot,
        isAvailable: !bookedSlotIds.has(slot.id),
        isBooked: bookedSlotIds.has(slot.id)
      }));

      return res.status(200).json({
        success: true,
        amenity,
        date,
        isPlayground: true,
        slots: slotsWithStatus
      });
    } else {
      // For single-event exclusivity amenities (Function Hall, Clubhouse)
      const existingBookings = await query(
        `SELECT id, booking_number, status 
         FROM amenity_bookings 
         WHERE amenity_id = ? AND booking_date = ? AND status != 'cancelled'`,
        [amenityId, date]
      );

      const isExclusive = amenity.name.toLowerCase().includes('hall') || amenity.name.toLowerCase().includes('clubhouse');
      const isAvailable = isExclusive ? existingBookings.length === 0 : existingBookings.length < (amenity.capacity || 20);

      return res.status(200).json({
        success: true,
        amenity,
        date,
        isPlayground: false,
        isAvailable,
        currentBookingsCount: existingBookings.length,
        capacity: amenity.capacity
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new Amenity Booking
 */
const createBooking = async (req, res, next) => {
  try {
    const { amenityId, bookingDate, playgroundSlotId, purpose } = req.body;
    const user = req.user;

    if (!amenityId || !bookingDate) {
      return res.status(400).json({
        success: false,
        message: 'Amenity ID and booking date are required.'
      });
    }

    if (!user.apartment_id) {
      return res.status(400).json({
        success: false,
        message: 'You must be assigned to an apartment unit to make amenity reservations.'
      });
    }

    // Call concurrency-safe transactional booking service
    const booking = await createBookingWithValidation({
      userId: user.id,
      apartmentId: user.apartment_id,
      amenityId: parseInt(amenityId, 10),
      bookingDate,
      playgroundSlotId: playgroundSlotId ? parseInt(playgroundSlotId, 10) : null,
      purpose,
      userEmail: user.email,
      userName: user.full_name,
      apartmentNumber: user.apartment_number
    });

    return res.status(201).json({
      success: true,
      message: 'Amenity reservation confirmed successfully!',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Bookings (Admin: all, Owner: apartment, Tenant: own)
 */
const getAllBookings = async (req, res, next) => {
  try {
    const { amenityId, status, date, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const user = req.user;

    let where = [];
    let params = [];

    // Role-based scoping
    if (user.role === 'tenant') {
      where.push('b.user_id = ?');
      params.push(user.id);
    } else if (user.role === 'owner') {
      if (user.occupancy_mode === 'self_occupied') {
        where.push('b.apartment_id = ?');
        params.push(user.apartment_id);
      } else {
        where.push('b.apartment_id = ?');
        params.push(user.apartment_id);
      }
    }

    if (amenityId) {
      where.push('b.amenity_id = ?');
      params.push(amenityId);
    }
    if (status) {
      where.push('b.status = ?');
      params.push(status);
    }
    if (date) {
      where.push('b.booking_date = ?');
      params.push(date);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const sql = `
      SELECT 
        b.*,
        a.name AS amenity_name, a.booking_price,
        ps.slot_name, ps.start_time, ps.end_time,
        u.full_name, u.email, u.phone,
        apt.apartment_number, apt.building_block
      FROM amenity_bookings b
      JOIN amenities a ON b.amenity_id = a.id
      LEFT JOIN playground_slots ps ON b.playground_slot_id = ps.id
      JOIN users u ON b.user_id = u.id
      JOIN apartments apt ON b.apartment_id = apt.id
      ${whereSql}
      ORDER BY b.booking_date DESC, b.id DESC
      LIMIT ? OFFSET ?
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM amenity_bookings b
      ${whereSql}
    `;

    const bookings = await query(sql, [...params, parseInt(limit, 10), offset]);
    const totalCount = await query(countSql, params);

    return res.status(200).json({
      success: true,
      data: bookings,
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

/**
 * Get Booking by ID
 */
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const sql = `
      SELECT 
        b.*,
        a.name AS amenity_name, a.booking_rules,
        ps.slot_name, ps.start_time, ps.end_time,
        u.full_name, u.email, u.phone,
        apt.apartment_number, apt.building_block
      FROM amenity_bookings b
      JOIN amenities a ON b.amenity_id = a.id
      LEFT JOIN playground_slots ps ON b.playground_slot_id = ps.id
      JOIN users u ON b.user_id = u.id
      JOIN apartments apt ON b.apartment_id = apt.id
      WHERE b.id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const booking = rows[0];

    // Authorization check
    if (user.role === 'tenant' && booking.user_id !== user.id) {
      return res.status(403).json({ success: false, message: 'Access denied to this booking.' });
    }
    if (user.role === 'owner' && booking.apartment_id !== user.apartment_id) {
      return res.status(403).json({ success: false, message: 'Access denied to this booking.' });
    }

    return res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel a Booking (Admin, or User who made it)
 */
const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const rows = await query('SELECT * FROM amenity_bookings WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }
    const booking = rows[0];

    // Ownership check
    if (user.role !== 'admin' && booking.user_id !== user.id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to cancel this booking.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled.' });
    }

    await withTransaction(async (conn) => {
      // Update booking status
      await conn.execute("UPDATE amenity_bookings SET status = 'cancelled' WHERE id = ?", [id]);

      // Cancel associated pending bill if not yet paid
      await conn.execute(
        "UPDATE bills SET status = 'Cancelled' WHERE booking_id = ? AND status = 'Pending'",
        [id]
      );

      // Create notification
      await conn.execute(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, ?, ?, 'warning', ?)`,
        [
          booking.user_id,
          'Booking Cancelled',
          `Booking ${booking.booking_number} for date ${booking.booking_date} has been cancelled.`,
          '/tenant/amenities'
        ]
      );
    });

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkAvailability,
  createBooking,
  getAllBookings,
  getBookingById,
  cancelBooking
};
