const User       = require('../models/User');
const Transition = require('../models/Transcition');
const redis = require('../config/redis');
async function buyCredits(req, res) {
    try {
        const { amount } = req.body;
        const user = await User.findById(req.user.user_id);
        user.credits += amount;
        await user.save();
        await redis.del(`user:${req.user.user_id}`);
        await Transition.create({
            user_id:     req.user.user_id,
            type:        'credit_purchase',
            amount:      amount,
            description: 'User purchased credits'
        });

        res.json({ message: 'Credits successfully added to your account.', totalCredits: user.credits });
    } catch (err) {
        res.status(500).send(`Something went wrong: ${err}`);
    }
}

module.exports = { buyCredits };
