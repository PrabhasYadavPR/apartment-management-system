const { query, withTransaction } = require('../config/db');
const { generateReferenceNumber } = require('../utils/helpers');
const { sendBillingNotification } = require('../services/emailService');

/**
 * 1. Get All Bills (Admin: all, Owner: apartment, Tenant: own)
 */
const getAllBills = async (req, res, next) => {
  try {
    const { status, billType, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const user = req.user;

    let where = [];
    let params = [];

    // Role-based visibility
    if (user.role === 'tenant') {
      where.push('b.user_id = ?');
      params.push(user.id);
    } else if (user.role === 'owner') {
      where.push('b.apartment_id = ?');
      params.push(user.apartment_id);
    }

    if (status) {
      where.push('b.status = ?');
      params.push(status);
    }
    if (billType) {
      where.push('b.bill_type = ?');
      params.push(billType);
    }
    if (search) {
      where.push('(b.bill_number LIKE ? OR b.title LIKE ? OR u.full_name LIKE ? OR apt.apartment_number LIKE ?)');
      const pattern = `%${search.trim()}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const sql = `
      SELECT 
        b.*,
        u.full_name, u.email, u.phone,
        apt.apartment_number, apt.building_block,
        bk.booking_number, a.name AS amenity_name
      FROM bills b
      JOIN users u ON b.user_id = u.id
      JOIN apartments apt ON b.apartment_id = apt.id
      LEFT JOIN amenity_bookings bk ON b.booking_id = bk.id
      LEFT JOIN amenities a ON bk.amenity_id = a.id
      ${whereSql}
      ORDER BY 
        CASE 
          WHEN b.status = 'Pending' THEN 1
          WHEN b.status = 'Overdue' THEN 2
          WHEN b.status = 'Paid' THEN 3
          ELSE 4 
        END,
        b.billing_date DESC, b.id DESC
      LIMIT ? OFFSET ?
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM bills b
      JOIN users u ON b.user_id = u.id
      JOIN apartments apt ON b.apartment_id = apt.id
      ${whereSql}
    `;

    const bills = await query(sql, [...params, parseInt(limit, 10), offset]);
    const totalCount = await query(countSql, params);

    return res.status(200).json({
      success: true,
      data: bills,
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
 * 2. Get Bill by ID
 */
const getBillById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const sql = `
      SELECT 
        b.*,
        u.full_name, u.email, u.phone,
        apt.apartment_number, apt.building_block,
        bk.booking_number, bk.booking_date, a.name AS amenity_name, ps.slot_name
      FROM bills b
      JOIN users u ON b.user_id = u.id
      JOIN apartments apt ON b.apartment_id = apt.id
      LEFT JOIN amenity_bookings bk ON b.booking_id = bk.id
      LEFT JOIN amenities a ON bk.amenity_id = a.id
      LEFT JOIN playground_slots ps ON bk.playground_slot_id = ps.id
      WHERE b.id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Invoice not found.' });
    }

    const bill = rows[0];

    // Authorization
    if (user.role === 'tenant' && bill.user_id !== user.id) {
      return res.status(403).json({ success: false, message: 'Access denied to this invoice.' });
    }
    if (user.role === 'owner' && bill.apartment_id !== user.apartment_id) {
      return res.status(403).json({ success: false, message: 'Access denied to this invoice.' });
    }

    // Fetch payments
    bill.payments = await query(
      `SELECT p.*, u.full_name AS recorded_by_name 
       FROM payments p 
       JOIN users u ON p.recorded_by_user_id = u.id 
       WHERE p.bill_id = ?`,
      [id]
    );

    return res.status(200).json({
      success: true,
      data: bill
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 3. Create Custom Bill (Admin)
 */
const createBill = async (req, res, next) => {
  try {
    const { userId, apartmentId, billType, title, description, amount, dueDate } = req.body;

    if (!userId || !apartmentId || !title || !amount || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Resident, apartment, title, amount, and due date are required.'
      });
    }

    const billNumber = generateReferenceNumber('INV');

    await withTransaction(async (conn) => {
      await conn.execute(
        `INSERT INTO bills 
         (bill_number, user_id, apartment_id, bill_type, title, description, amount, billing_date, due_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), ?, 'Pending')`,
        [
          billNumber,
          userId,
          apartmentId,
          billType || 'maintenance',
          title.trim(),
          description || null,
          parseFloat(amount),
          dueDate
        ]
      );

      await conn.execute(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'New Invoice Generated', ?, 'info', '/tenant/bills')`,
        [userId, `Bill ${billNumber} for ₹${amount} has been issued. Due: ${dueDate}.`]
      );
    });

    return res.status(201).json({
      success: true,
      message: 'Bill generated successfully.',
      billNumber
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. Simulate Payment ("Mark as Paid")
 */
const markAsPaid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paymentMethod = 'simulated', remarks } = req.body;
    const currentUser = req.user;

    const bills = await query('SELECT * FROM bills WHERE id = ?', [id]);
    if (bills.length === 0) {
      return res.status(404).json({ success: false, message: 'Bill not found.' });
    }
    const bill = bills[0];

    if (bill.status === 'Paid') {
      return res.status(400).json({ success: false, message: 'Bill has already been paid.' });
    }

    const paymentRef = generateReferenceNumber('PAY-TXN');

    await withTransaction(async (conn) => {
      // 1. Update Bill status
      await conn.execute(
        `UPDATE bills SET status = 'Paid', paid_at = NOW() WHERE id = ?`,
        [id]
      );

      // 2. Insert Payment record
      await conn.execute(
        `INSERT INTO payments (bill_id, payment_reference, amount, payment_method, recorded_by_user_id, remarks)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, paymentRef, bill.amount, paymentMethod, currentUser.id, remarks || 'Simulated payment transaction confirmed.']
      );

      // 3. Notification to bill owner
      await conn.execute(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Payment Received', ?, 'success', '/tenant/bills')`,
        [bill.user_id, `Payment for invoice ${bill.bill_number} (₹${bill.amount}) recorded successfully.`]
      );
    });

    return res.status(200).json({
      success: true,
      message: 'Payment recorded successfully! Invoice marked as Paid.',
      paymentReference: paymentRef
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBills,
  getBillById,
  createBill,
  markAsPaid
};
