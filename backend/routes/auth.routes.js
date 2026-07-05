const express    = require('express');
const router     = express.Router();
const verifying  = require('../middleware/auth');
const { signUp, logIn, logOut, dashboard, profile, authCheck,getMe} = require('../controllers/auth.controller');

router.post('/sign_up',    signUp);
router.post('/log_in',     logIn);
router.post('/logout',     logOut);
router.get('/dashboard',   verifying, dashboard);
router.get('/profile',     verifying, profile);
router.get('/auth-check',  verifying, authCheck);
router.get('/me', verifying, getMe);
module.exports = router;
