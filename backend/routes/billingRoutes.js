const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(authenticateToken);

router.get('/', billingController.getAllBills);
router.get('/:id', billingController.getBillById);
router.post('/', authorizeRoles('admin'), billingController.createBill);
router.post('/:id/pay', billingController.markAsPaid);

module.exports = router;
