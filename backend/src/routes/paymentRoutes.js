const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Route to initiate a payment
router.post('/initiate', paymentController.initiatePayment);

// Route for payment verification/success callbacks (e.g., from SSLCommerz or Aamarpay)
router.post('/callback/:gateway', paymentController.paymentCallback);

// Webhook route for Stripe, Binance Pay, etc.
router.post('/webhook/:gateway', express.raw({ type: 'application/json' }), paymentController.webhookHandler);

// Route to get available payment methods
router.get('/methods', paymentController.getPaymentMethods);

module.exports = router;
