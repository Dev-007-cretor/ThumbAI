const jwt = require('jsonwebtoken');

function verifying(req, res, next) {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).send('Access not allowed');

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decode;
        next();
    } catch (err) {
        res.status(401).send('User is not verified');
    }
}

module.exports = verifying;
