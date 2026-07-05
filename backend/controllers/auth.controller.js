const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');
const redis = require('../config/redis');
async function signUp(req, res) {
    const { username, password, email } = req.body;
    if (!username || !password || !email)
        return res.status(400).send('Credentials are not filled');
    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!strongPassword.test(password))
        return res.status(400).json({
            message: "Password must be at least 8 characters and include uppercase, lowercase, number and special character (@$!%*?&)"
        });
    try {
        const hashpassword = await bcrypt.hash(password, 10);
        const user = new User({ username, password: hashpassword, email });
        await user.save();
        res.send('Data saved in database');
    } catch (err) {
        res.status(500).send(`Something went wrong: ${err}`);
    }
}
 
async function logIn(req, res) {
    const { username, password } = req.body;
    if (!username || !password)
        return res.status(400).send('Fields are empty');

    const userDB = await User.findOne({ username });
    if (!userDB) return res.status(404).send('User not found');

    try {
        const isMatch = await bcrypt.compare(password, userDB.password);
        if (!isMatch) return res.status(401).send('Password is wrong');

        const token = jwt.sign(
            { user_id: userDB._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.cookie('token', token, {
            httpOnly: true,
            secure: false,
            sameSite: true,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        res.send(token);
    } catch (err) {
        res.status(500).send('Something went wrong');
    }
}

async function getMe(req, res) {
    try {
        // check cache
        const cacheKey = `user:${req.user.user_id}`;
        const cached = await redis.get(cacheKey);
        if (cached) {
            return res.json(cached);
        }

        const user = await User.findById(req.user.user_id).select('-password');
        if (!user) return res.status(404).send('User not found');

        // cache for 2 minutes
        await redis.set(cacheKey, user, { ex: 120 });

        res.json(user);
    } catch (err) {
        res.status(500).send('Something went wrong: ' + err);
    }
}

function logOut(req, res) {
    res.clearCookie('token');
    res.send('User is logged out');
}

function dashboard(req, res) {
    res.send('Welcome user');
}

function profile(req, res) {
    res.json({ message: 'User in profile page', user: req.user });
}

function authCheck(req, res) {
    res.json({ message: 'User authenticated', user: req.user });
}

module.exports = { signUp, logIn, logOut, dashboard, profile, authCheck, getMe };
