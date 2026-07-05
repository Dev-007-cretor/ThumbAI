const express   = require('express');
const router    = express.Router();
const verifying = require('../middleware/auth');
const { buyCredits } = require('../controllers/credit.controller');

router.post('/buy', verifying, buyCredits);

module.exports = router;
