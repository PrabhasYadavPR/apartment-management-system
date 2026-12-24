/**
 * Role-based authorization middleware
 * Accepts one or more role strings e.g. authorizeRoles('admin', 'owner')
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized access. Role identification missing.'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted. Requires one of [${allowedRoles.join(', ')}] permissions.`
      });
    }

    next();
  };
};

module.exports = {
  authorizeRoles
};
