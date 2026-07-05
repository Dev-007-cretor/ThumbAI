const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const User = require('../models/User');
const Transition = require('../models/Transcition');

// Step 1 - create order
async function createOrder(req, res) {
    try {
        const { amount } = req.body; // amount in credits e.g. 10, 25, 50

        const priceMap = { 10: 4900, 25: 9900, 50: 17900 }; // price in paise
        const orderAmount = priceMap[amount];
        if (!orderAmount) return res.status(400).json({ message: "Invalid pack selected" });

        const order = await razorpay.orders.create({
            amount: orderAmount,
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
            notes: {
                user_id: req.user.user_id,
                credits: amount
            }
        });

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID
        });
    } catch (err) {
        res.status(500).send("Something went wrong: " + err.message);
    }
}

// Step 2 - verify payment and add credits
async function verifyPayment(req, res) {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, credits } = req.body;

        // verify signature
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (expectedSignature !== razorpay_signature)
            return res.status(400).json({ message: "Payment verification failed" });

        // add credits
        const user = await User.findById(req.user.user_id);
        user.credits += credits;
        await user.save();

        await Transition.create({
            user_id: req.user.user_id,
            type: "credit_purchase",
            amount: credits,
            description: `Purchased ${credits} credits via Razorpay`
        });

        res.json({
            message: "Payment verified and credits added",
            totalCredits: user.credits
        });
    } catch (err) {
        res.status(500).send("Something went wrong: " + err.message);
    }
}

module.exports = { createOrder, verifyPayment };