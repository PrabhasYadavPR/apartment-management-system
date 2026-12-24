const { query, withTransaction } = require('../config/db');
const { generateReferenceNumber } = require('../utils/helpers');
const { sendComplaintAcknowledgement, sendComplaintCompletion } = require('../services/emailService');

/**
 * 1. Create Complaint (Tenant or Self-Occupied Owner)
 */
const createComplaint = async (req, res, next) => {
  try {
    const { category, title, description, priority } = req.body;
    const user = req.user;

    if (!category || !title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Category, title, and description are required to raise a complaint.'
      });
    }

    if (!user.apartment_id) {
      return res.status(400).json({
        success: false,
        message: 'You must be assigned to an apartment unit to log a maintenance ticket.'
      });
    }

    const validCategories = ['Plumbing', 'Electrical', 'Housekeeping', 'Security', 'Water supply', 'Other maintenance issues'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
      });
    }

    const complaintNumber = generateReferenceNumber('CMP');
    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const ticketPriority = priority || 'Medium';

    const complaintId = await withTransaction(async (conn) => {
      // 1. Insert Complaint
      const [cResult] = await conn.execute(
        `INSERT INTO complaints 
         (complaint_number, user_id, apartment_id, category, title, description, attachment_url, priority, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Submitted')`,
        [complaintNumber, user.id, user.apartment_id, category, title.trim(), description.trim(), attachmentUrl, ticketPriority]
      );
      const newId = cResult.insertId;

      // 2. Initial Audit Trail Entry
      await conn.execute(
        `INSERT INTO complaint_updates (complaint_id, updated_by_user_id, previous_status, new_status, comment)
         VALUES (?, ?, NULL, 'Submitted', 'Complaint ticket submitted by resident.')`,
        [newId, user.id]
      );

      // 3. Notification to resident
      await conn.execute(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Complaint Logged', ?, 'info', '/tenant/complaints')`,
        [user.id, `Ticket ${complaintNumber} has been received and queued for review.`]
      );

      return newId;
    });

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      data: {
        id: complaintId,
        complaintNumber,
        category,
        title,
        status: 'Submitted'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 2. Get All Complaints (Admin: all; Owner: apartment complaints; Tenant: own complaints)
 */
const getAllComplaints = async (req, res, next) => {
  try {
    const { category, status, priority, search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const user = req.user;

    let where = [];
    let params = [];

    // Role-based visibility
    if (user.role === 'tenant') {
      where.push('c.user_id = ?');
      params.push(user.id);
    } else if (user.role === 'owner') {
      where.push('c.apartment_id = ?');
      params.push(user.apartment_id);
    }

    if (category) {
      where.push('c.category = ?');
      params.push(category);
    }
    if (status) {
      where.push('c.status = ?');
      params.push(status);
    }
    if (priority) {
      where.push('c.priority = ?');
      params.push(priority);
    }
    if (search) {
      where.push('(c.complaint_number LIKE ? OR c.title LIKE ? OR c.description LIKE ? OR apt.apartment_number LIKE ?)');
      const pattern = `%${search.trim()}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const sql = `
      SELECT 
        c.*,
        u.full_name AS resident_name, u.email AS resident_email, u.phone AS resident_phone,
        apt.apartment_number, apt.building_block, apt.floor_number
      FROM complaints c
      JOIN users u ON c.user_id = u.id
      JOIN apartments apt ON c.apartment_id = apt.id
      ${whereSql}
      ORDER BY 
        CASE 
          WHEN c.status = 'Submitted' THEN 1
          WHEN c.status = 'Acknowledged' THEN 2
          WHEN c.status = 'In Progress' THEN 3
          WHEN c.status = 'Resolved' THEN 4
          ELSE 5 
        END,
        c.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const countSql = `
      SELECT COUNT(*) AS total
      FROM complaints c
      JOIN users u ON c.user_id = u.id
      JOIN apartments apt ON c.apartment_id = apt.id
      ${whereSql}
    `;

    const complaints = await query(sql, [...params, parseInt(limit, 10), offset]);
    const totalCount = await query(countSql, params);

    return res.status(200).json({
      success: true,
      data: complaints,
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
 * 3. Get Complaint by ID (with updates audit trail)
 */
const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const sql = `
      SELECT 
        c.*,
        u.full_name AS resident_name, u.email AS resident_email, u.phone AS resident_phone,
        apt.apartment_number, apt.building_block, apt.floor_number
      FROM complaints c
      JOIN users u ON c.user_id = u.id
      JOIN apartments apt ON c.apartment_id = apt.id
      WHERE c.id = ?
      LIMIT 1
    `;

    const rows = await query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Complaint ticket not found.' });
    }

    const complaint = rows[0];

    // Authorization
    if (user.role === 'tenant' && complaint.user_id !== user.id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to view this complaint.' });
    }
    if (user.role === 'owner' && complaint.apartment_id !== user.apartment_id) {
      return res.status(403).json({ success: false, message: 'You are not authorized to view this complaint.' });
    }

    // Fetch audit timeline
    const updates = await query(
      `SELECT cu.*, u.full_name AS updated_by_name, r.name AS updated_by_role
       FROM complaint_updates cu
       JOIN users u ON cu.updated_by_user_id = u.id
       JOIN roles r ON u.role_id = r.id
       WHERE cu.complaint_id = ?
       ORDER BY cu.created_at ASC`,
      [id]
    );

    complaint.updates = updates;

    return res.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 4. Update Complaint Status / Assign Staff / Remarks (Admin)
 */
const updateComplaint = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, priority, assignedStaff, adminRemarks, resolutionDetails, comment } = req.body;
    const adminUser = req.user;

    const rows = await query(
      `SELECT c.*, u.full_name, u.email, apt.apartment_number 
       FROM complaints c 
       JOIN users u ON c.user_id = u.id 
       JOIN apartments apt ON c.apartment_id = apt.id 
       WHERE c.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Complaint ticket not found.' });
    }
    const currentComplaint = rows[0];
    const previousStatus = currentComplaint.status;
    const newStatus = status || previousStatus;

    const isNowResolved = (newStatus === 'Resolved' || newStatus === 'Closed') && previousStatus !== 'Resolved' && previousStatus !== 'Closed';
    const resolvedAtValue = isNowResolved ? new Date().toISOString().slice(0, 19).replace('T', ' ') : currentComplaint.resolved_at;

    await withTransaction(async (conn) => {
      // 1. Update Complaint
      await conn.execute(
        `UPDATE complaints SET
          status = ?,
          priority = COALESCE(?, priority),
          assigned_staff = COALESCE(?, assigned_staff),
          admin_remarks = COALESCE(?, admin_remarks),
          resolution_details = COALESCE(?, resolution_details),
          resolved_at = ?
         WHERE id = ?`,
        [
          newStatus,
          priority || null,
          assignedStaff || null,
          adminRemarks || null,
          resolutionDetails || null,
          resolvedAtValue,
          id
        ]
      );

      // 2. Add Audit Log if status or comment changed
      const updateNote = comment || (newStatus !== previousStatus ? `Status updated from ${previousStatus} to ${newStatus}` : 'Ticket details updated');
      await conn.execute(
        `INSERT INTO complaint_updates (complaint_id, updated_by_user_id, previous_status, new_status, comment)
         VALUES (?, ?, ?, ?, ?)`,
        [id, adminUser.id, previousStatus, newStatus, updateNote]
      );

      // 3. Resident Notification
      const notificationMsg = newStatus === 'Resolved'
        ? `Your complaint ${currentComplaint.complaint_number} has been resolved.`
        : `Your complaint ${currentComplaint.complaint_number} status is now ${newStatus}.`;

      await conn.execute(
        `INSERT INTO notifications (user_id, title, message, type, link)
         VALUES (?, 'Complaint Status Update', ?, 'info', '/tenant/complaints')`,
        [currentComplaint.user_id, notificationMsg]
      );
    });

    // 4. Send Emails outside transaction
    setImmediate(async () => {
      try {
        if (newStatus === 'Acknowledged' && previousStatus !== 'Acknowledged') {
          await sendComplaintAcknowledgement({
            to: currentComplaint.email,
            name: currentComplaint.full_name,
            complaintNumber: currentComplaint.complaint_number,
            category: currentComplaint.category,
            title: currentComplaint.title,
            apartmentNumber: currentComplaint.apartment_number
          });
        } else if (newStatus === 'Resolved' && previousStatus !== 'Resolved') {
          await sendComplaintCompletion({
            to: currentComplaint.email,
            name: currentComplaint.full_name,
            complaintNumber: currentComplaint.complaint_number,
            title: currentComplaint.title,
            resolutionDetails: resolutionDetails || adminRemarks,
            resolvedAt: new Date().toLocaleString()
          });
        }
      } catch (e) {
        console.warn('[Complaint Email Warning]:', e.message);
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      status: newStatus
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaint
};
