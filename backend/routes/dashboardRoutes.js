const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(authenticateToken);

router.get('/admin', authorizeRoles('admin'), dashboardController.getAdminDashboard);
router.get('/owner', authorizeRoles('owner'), dashboardController.getOwnerDashboard);
router.get('/tenant', authorizeRoles('tenant'), dashboardController.getTenantDashboard);

module.exports = router;
