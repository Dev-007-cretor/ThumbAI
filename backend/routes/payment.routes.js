const express = require('express');
const router = express.Router();
const verifying = require('../middleware/auth');
const { createOrder, verifyPayment } = require('../controllers/payment.controller');

router.post('/create-order', verifying, createOrder);
router.post('/verify', verifying, verifyPayment);

module.exports = router;