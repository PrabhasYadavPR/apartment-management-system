const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authenticateToken);

// Owner self-service routes (Owner role)
router.get('/me/apartment', authorizeRoles('owner'), ownerController.getOwnerApartment);
router.post('/me/switch-mode', authorizeRoles('owner'), ownerController.switchOccupancyMode);
router.get('/me/tenants', authorizeRoles('owner'), ownerController.getMyTenants);
router.post('/me/tenants', authorizeRoles('owner'), ownerController.createTenantByOwner);
router.put('/me/tenants/:id', authorizeRoles('owner'), ownerController.updateTenantByOwner);
router.delete('/me/tenants/:id', authorizeRoles('owner'), ownerController.deleteTenantByOwner);
router.get('/me/complaints', authorizeRoles('owner'), ownerController.getOwnerTenantComplaints);
router.get('/me/bookings', authorizeRoles('owner'), ownerController.getOwnerTenantBookings);

// Admin Owner Management routes (Admin role)
router.get('/', authorizeRoles('admin'), ownerController.getAllOwners);
router.get('/:id', authorizeRoles('admin'), ownerController.getOwnerById);
router.post('/', authorizeRoles('admin'), ownerController.createOwner);
router.put('/:id', authorizeRoles('admin'), ownerController.updateOwner);
router.delete('/:id', authorizeRoles('admin'), ownerController.deleteOwner);

module.exports = router;
