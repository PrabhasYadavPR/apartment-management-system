const express = require('express');
const router = express.Router();
const tenantController = require('../controllers/tenantController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(authenticateToken);

// Tenant personal lease details
router.get('/me/apartment', authorizeRoles('tenant'), tenantController.getTenantApartmentAndOwner);

// Admin Tenant Management
router.get('/', authorizeRoles('admin'), tenantController.getAllTenants);
router.get('/:id', authorizeRoles('admin'), tenantController.getTenantById);
router.put('/:id', authorizeRoles('admin'), tenantController.updateTenant);
router.delete('/:id', authorizeRoles('admin'), tenantController.deleteTenant);

module.exports = router;
