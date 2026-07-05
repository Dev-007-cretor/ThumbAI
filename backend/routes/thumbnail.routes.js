const express    = require('express');
const router     = express.Router();
const verifying  = require('../middleware/auth');
const { thumbnailRateLimit } = require('../middleware/rateLimit');
const {
    generateThumbnail,
    getMyThumbnails,
    downloadThumbnail,
    deleteThumbnail,
    getBuyHistory
} = require('../controllers/thumbnail.controller');

router.post('/generate',         thumbnailRateLimit, verifying, generateThumbnail);
router.get('/my',                verifying, getMyThumbnails);
router.get('/download/:id',      verifying, downloadThumbnail);
router.delete('/:id',            verifying, deleteThumbnail);
router.get('/buy-history',       verifying, getBuyHistory);

module.exports = router;
