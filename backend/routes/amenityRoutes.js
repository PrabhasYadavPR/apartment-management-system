const express = require('express');
const router = express.Router();
const amenityController = require('../controllers/amenityController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Get amenities and playground slots
router.get('/', amenityController.getAllAmenities);
router.get('/playground-slots', amenityController.getPlaygroundSlots);
router.get('/:id', amenityController.getAmenityById);

// Admin modify amenity
router.put('/:id', authenticateToken, authorizeRoles('admin'), amenityController.updateAmenity);

module.exports = router;
