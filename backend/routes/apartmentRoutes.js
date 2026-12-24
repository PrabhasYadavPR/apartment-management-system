const express = require('express');
const router = express.Router();
const apartmentController = require('../controllers/apartmentController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// Public or registration helper (get available units)
router.get('/available', apartmentController.getAvailableApartments);

// Authenticated routes
router.use(authenticateToken);

router.get('/', apartmentController.getAllApartments);
router.get('/:id', apartmentController.getApartmentById);
router.post('/', authorizeRoles('admin'), apartmentController.createApartment);
router.put('/:id', authorizeRoles('admin'), apartmentController.updateApartment);
router.delete('/:id', authorizeRoles('admin'), apartmentController.deleteApartment);

module.exports = router;
