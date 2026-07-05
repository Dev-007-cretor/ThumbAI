const rateLimit = require('express-rate-limit');

const thumbnailRateLimit = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    message: { message: 'Too many requests, please try again after a minute.' }
});

module.exports = { thumbnailRateLimit };
