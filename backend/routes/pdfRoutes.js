const express = require('express');
const router = express.Router();
const pdfController = require('../controllers/pdfController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.get('/complaint/:id', pdfController.downloadComplaintPDF);
router.get('/booking/:id', pdfController.downloadBookingPDF);
router.get('/bill/:id', pdfController.downloadBillPDF);

module.exports = router;
