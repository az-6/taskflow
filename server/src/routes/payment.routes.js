const express = require('express');
const router = express.Router();

const { requireAuth } = require('../middlewares/auth.middleware');
const paymentController = require('../controllers/payment.controller');

// Midtrans webhook does NOT require auth (called by Midtrans servers)
router.post('/notification', paymentController.handleNotification);

// Protected payment routes
router.post('/create', requireAuth, paymentController.createPayment);
router.get('/status', requireAuth, paymentController.getPaymentStatus);

module.exports = router;
