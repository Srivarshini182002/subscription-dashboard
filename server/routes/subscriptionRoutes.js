const express = require('express');
const router = express.Router();
const { subscribe, createCheckoutSession, verifyPayment, getMySubscription, getAllSubscriptions, getDashboardStats } = require('../controllers/subscriptionController');
const { protect, admin } = require('../middleware/authMiddleware');

// Validations can be added here as middleware

router.post('/create-checkout-session', protect, createCheckoutSession);
router.post('/verify-payment', protect, verifyPayment);

// Deprecated or Legacy
router.post('/:planId', protect, subscribe);
router.get('/my-subscription', protect, getMySubscription);
router.get('/dashboard-stats', protect, getDashboardStats);
router.get('/admin/all', protect, admin, getAllSubscriptions);

module.exports = router;
