const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { query, withTransaction } = require('../config/db');
const { sendRegistrationConfirmation, sendPasswordResetEmail } = require('../services/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'apartments_management_super_jwt_secret_greenwood_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

/**
 * Generate standard JWT token payload
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      role_id: user.role_id
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * User Login (Email & Password)
 */
const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const sql = `
      SELECT 
        u.*, 
        r.name AS role,
        o.id AS owner_id, o.occupancy_mode,
        t.id AS tenant_id,
        COALESCE(o.apartment_id, t.apartment_id) AS apartment_id,
        apt.apartment_number, apt.building_block
      FROM users u
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN owners o ON o.user_id = u.id
      LEFT JOIN tenants t ON t.user_id = u.id
      LEFT JOIN apartments apt ON apt.id = COALESCE(o.apartment_id, t.apartment_id)
      WHERE u.email = ?
      LIMIT 1
    `;

    const users = await query(sql, [email.trim().toLowerCase()]);
    if (!users || users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const user = users[0];

    // Optional role verification if role selected in login UI
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This account is registered as '${user.role.toUpperCase()}'. Please select the correct login tab.`
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated by the administrator.'
      });
    }

    // Verify Password
    const isMatch = await bcrypt.compare(password, user.password_hash || '');
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user);

    // Sanitize user object
    delete user.password_hash;
    delete user.reset_token;
    delete user.reset_token_expires;

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Google OAuth 2.0 Sign In / Verification
 */
const googleAuth = async (req, res, next) => {
  try {
    const { email, googleId, fullName, avatarUrl } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Google authentication did not provide an email address.'
      });
    }

    const targetEmail = email.trim().toLowerCase();

    // Check if user exists in database
    const sql = `
      SELECT 
        u.*, 
        r.name AS role,
        o.id AS owner_id, o.occupancy_mode,
        t.id AS tenant_id,
        COALESCE(o.apartment_id, t.apartment_id) AS apartment_id,
        apt.apartment_number, apt.building_block
      FROM users u
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN owners o ON o.user_id = u.id
      LEFT JOIN tenants t ON t.user_id = u.id
      LEFT JOIN apartments apt ON apt.id = COALESCE(o.apartment_id, t.apartment_id)
      WHERE u.email = ? OR u.google_id = ?
      LIMIT 1
    `;

    const users = await query(sql, [targetEmail, googleId || '']);

    if (!users || users.length === 0) {
      // Requirement: Google auth must not automatically grant a user an arbitrary role
      return res.status(403).json({
        success: false,
        requiresRegistration: true,
        email: targetEmail,
        message: 'No registered resident account found for this Google email. Please register as an Owner or Tenant first, or contact the society administrator.'
      });
    }

    const user = users[0];

    // Link google_id if not already set
    if (!user.google_id && googleId) {
      await query('UPDATE users SET google_id = ?, is_verified = 1 WHERE id = ?', [googleId, user.id]);
    }

    const token = generateToken(user);
    delete user.password_hash;

    return res.status(200).json({
      success: true,
      message: 'Google authentication successful',
      token,
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Owner Self-Registration (Validated)
 */
const registerOwner = async (req, res, next) => {
  try {
    const { email, password, fullName, phone, apartmentId, purchaseDate, emergencyContact } = req.body;

    if (!email || !password || !fullName || !apartmentId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password, full name, and apartment selection.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already registered
    const existing = await query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please sign in or use another email.'
      });
    }

    // Check apartment exists and is not already owned
    const aptCheck = await query('SELECT id, apartment_number, status FROM apartments WHERE id = ?', [apartmentId]);
    if (aptCheck.length === 0) {
      return res.status(404).json({ success: false, message: 'Selected apartment does not exist.' });
    }

    const existingOwner = await query('SELECT id FROM owners WHERE apartment_id = ?', [apartmentId]);
    if (existingOwner.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Apartment ${aptCheck[0].apartment_number} already has a registered owner.`
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await withTransaction(async (conn) => {
      // 1. Insert user with role_id = 2 (owner)
      const [uResult] = await conn.execute(
        `INSERT INTO users (role_id, email, password_hash, full_name, phone, is_verified, is_active)
         VALUES (2, ?, ?, ?, ?, 1, 1)`,
        [normalizedEmail, passwordHash, fullName.trim(), phone || null]
      );
      const newUserId = uResult.insertId;

      // 2. Insert owner record
      const [oResult] = await conn.execute(
        `INSERT INTO owners (user_id, apartment_id, occupancy_mode, emergency_contact, purchase_date)
         VALUES (?, ?, 'self_occupied', ?, ?)`,
        [newUserId, apartmentId, emergencyContact || null, purchaseDate || new Date().toISOString().split('T')[0]]
      );

      // 3. Update apartment status
      await conn.execute(
        `UPDATE apartments SET status = 'owner_occupied' WHERE id = ?`,
        [apartmentId]
      );

      return { userId: newUserId, ownerId: oResult.insertId, apartmentNumber: aptCheck[0].apartment_number };
    });

    // Send confirmation email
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
      message: 'Owner registration successful! You can now log in.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Tenant Self-Registration (Validated)
 */
const registerTenant = async (req, res, next) => {
  try {
    const {
      email,
      password,
      fullName,
      phone,
      apartmentId,
      leaseStartDate,
      leaseEndDate,
      rentAmount,
      securityDeposit,
      emergencyContact
    } = req.body;

    if (!email || !password || !fullName || !apartmentId || !leaseStartDate || !leaseEndDate) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required fields including lease dates and apartment selection.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already registered
    const existing = await query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists. Please log in.'
      });
    }

    // Verify apartment exists and find its owner
    const apts = await query(
      `SELECT apt.id, apt.apartment_number, o.id AS owner_id 
       FROM apartments apt 
       LEFT JOIN owners o ON o.apartment_id = apt.id 
       WHERE apt.id = ?`,
      [apartmentId]
    );

    if (apts.length === 0) {
      return res.status(404).json({ success: false, message: 'Selected apartment does not exist.' });
    }

    const apartment = apts[0];
    if (!apartment.owner_id) {
      return res.status(400).json({
        success: false,
        message: `Apartment ${apartment.apartment_number} does not have a registered owner. Contact admin.`
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await withTransaction(async (conn) => {
      // 1. Insert user with role_id = 3 (tenant)
      const [uResult] = await conn.execute(
        `INSERT INTO users (role_id, email, password_hash, full_name, phone, is_verified, is_active)
         VALUES (3, ?, ?, ?, ?, 1, 1)`,
        [normalizedEmail, passwordHash, fullName.trim(), phone || null]
      );
      const newUserId = uResult.insertId;

      // 2. Insert tenant record
      const [tResult] = await conn.execute(
        `INSERT INTO tenants (user_id, apartment_id, owner_id, lease_start_date, lease_end_date, rent_amount, security_deposit, status, emergency_contact)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
        [
          newUserId,
          apartmentId,
          apartment.owner_id,
          leaseStartDate,
          leaseEndDate,
          parseFloat(rentAmount) || 0,
          parseFloat(securityDeposit) || 0,
          emergencyContact || null
        ]
      );

      // 3. Update apartment status
      await conn.execute(
        `UPDATE apartments SET status = 'rented' WHERE id = ?`,
        [apartmentId]
      );

      return { userId: newUserId, tenantId: tResult.insertId, apartmentNumber: apartment.apartment_number };
    });

    // Send confirmation email
    setImmediate(async () => {
      await sendRegistrationConfirmation({
        to: normalizedEmail,
        name: fullName,
        role: 'tenant',
        apartmentNumber: result.apartmentNumber
      });
    });

    return res.status(201).json({
      success: true,
      message: 'Tenant registration successful! You can now log in.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Forgot Password - Send Reset Link
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide your email address.' });
    }

    const users = await query('SELECT id, full_name, email FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (users.length === 0) {
      // For security, still return generic success so emails cannot be enumerated
      return res.status(200).json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been dispatched.'
      });
    }

    const user = users[0];
    const resetToken = crypto.randomBytes(32).toString('hex');

    await query(
      `UPDATE users 
       SET reset_token = ?, reset_token_expires = DATE_ADD(NOW(), INTERVAL 1 HOUR) 
       WHERE id = ?`,
      [resetToken, user.id]
    );

    // Send email
    await sendPasswordResetEmail({
      to: user.email,
      name: user.full_name,
      resetToken
    });

    return res.status(200).json({
      success: true,
      message: 'Password reset link dispatched to your registered email.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reset Password with Token
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, email, newPassword } = req.body;

    if (!token || !email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Token, email, and new password are required.'
      });
    }

    const users = await query(
      `SELECT id FROM users 
       WHERE email = ? AND reset_token = ? AND reset_token_expires > NOW()`,
      [email.trim().toLowerCase(), token]
    );

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Password reset token is invalid or has expired. Please request a new one.'
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await query(
      `UPDATE users 
       SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL 
       WHERE id = ?`,
      [passwordHash, users[0].id]
    );

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully! You can now log in with your new password.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current authenticated user details
 */
const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update authenticated user profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, newPassword } = req.body;
    const userId = req.user.id;

    if (newPassword) {
      const passwordHash = await bcrypt.hash(newPassword, 10);
      await query(
        'UPDATE users SET full_name = ?, phone = ?, password_hash = ? WHERE id = ?',
        [fullName || req.user.full_name, phone || req.user.phone, passwordHash, userId]
      );
    } else {
      await query(
        'UPDATE users SET full_name = ?, phone = ? WHERE id = ?',
        [fullName || req.user.full_name, phone || req.user.phone, userId]
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  googleAuth,
  registerOwner,
  registerTenant,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile
};
