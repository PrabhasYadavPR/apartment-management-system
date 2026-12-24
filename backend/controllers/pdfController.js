const { query } = require('../config/db');
const {
  generateComplaintPDF,
  generateBookingInvoicePDF,
  generateBillInvoicePDF
} = require('../services/pdfService');

/**
 * 1. Download Complaint Completion PDF
 * Only accessible if status is Resolved or Closed.
 */
const downloadComplaintPDF = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const sql = `
      SELECT 
        c.*,
        u.full_name, u.email, u.phone,
        apt.apartment_number, apt.building_block
      FROM complaints c
      JOIN users u ON c.user_id = u.id
      JOIN apartments apt ON c.apartment_id = apt.id
      WHERE c.id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Complaint record not found.' });
    }
    const complaint = rows[0];

    // Authorization
    if (user.role === 'tenant' && complaint.user_id !== user.id) {
      return res.status(403).json({ success: false, message: 'Access denied to this report.' });
    }
    if (user.role === 'owner' && complaint.apartment_id !== user.apartment_id) {
      return res.status(403).json({ success: false, message: 'Access denied to this report.' });
    }

    // Must be resolved or closed
    if (complaint.status !== 'Resolved' && complaint.status !== 'Closed') {
      return res.status(400).json({
        success: false,
        message: `Complaint completion reports can only be generated after resolution (Current status: ${complaint.status}).`
      });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Complaint-${complaint.complaint_number}.pdf"`);

    generateComplaintPDF(complaint, res);
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Download Amenity Booking Pass / Invoice PDF
 */
const downloadBookingPDF = async (req, res, next) => {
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

    // Authorization
    if (user.role === 'tenant' && booking.user_id !== user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    if (user.role === 'owner' && booking.apartment_id !== user.apartment_id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Booking-${booking.booking_number}.pdf"`);

    generateBookingInvoicePDF(booking, res);
  } catch (error) {
    next(error);
  }
};

/**
 * 3. Download Billing Receipt / Invoice PDF
 */
const downloadBillPDF = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const sql = `
      SELECT 
        b.*,
        u.full_name, u.email, u.phone,
        apt.apartment_number, apt.building_block
      FROM bills b
      JOIN users u ON b.user_id = u.id
      JOIN apartments apt ON b.apartment_id = apt.id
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
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    if (user.role === 'owner' && bill.apartment_id !== user.apartment_id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Invoice-${bill.bill_number}.pdf"`);

    generateBillInvoicePDF(bill, res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  downloadComplaintPDF,
  downloadBookingPDF,
  downloadBillPDF
};
