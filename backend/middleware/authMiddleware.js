const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token required. Please sign in.'
      });
    }

    const secret = process.env.JWT_SECRET || 'apartments_management_super_jwt_secret_greenwood_2026';
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Session has expired or token is invalid. Please log in again.'
      });
    }

    // Fetch user details with role and profile associations
    const sql = `
      SELECT 
        u.id, u.email, u.full_name, u.phone, u.avatar_url, u.is_active, u.is_verified,
        r.name AS role, r.id AS role_id,
        o.id AS owner_id, o.occupancy_mode,
        t.id AS tenant_id, t.owner_id AS leased_from_owner_id,
        COALESCE(o.apartment_id, t.apartment_id) AS apartment_id,
        apt.apartment_number, apt.building_block, apt.floor_number, apt.bhk_type
      FROM users u
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN owners o ON o.user_id = u.id
      LEFT JOIN tenants t ON t.user_id = u.id
      LEFT JOIN apartments apt ON apt.id = COALESCE(o.apartment_id, t.apartment_id)
      WHERE u.id = ? AND u.is_active = 1
      LIMIT 1
    `;

    const users = await query(sql, [decoded.id]);
    if (!users || users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or has been deactivated.'
      });
    }

    req.user = users[0];
    next();
  } catch (error) {
    console.error('[Auth Middleware Error]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal authentication validation error'
    });
  }
};

module.exports = {
  authenticateToken
};
