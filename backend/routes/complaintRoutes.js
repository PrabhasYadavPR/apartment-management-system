const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(authenticateToken);

// Submit complaint with optional file/image upload
router.post('/', upload.single('attachment'), complaintController.createComplaint);

// List and view complaints
router.get('/', complaintController.getAllComplaints);
router.get('/:id', complaintController.getComplaintById);

// Admin update status / assign staff / add remarks
router.put('/:id', authorizeRoles('admin'), complaintController.updateComplaint);

module.exports = router;
