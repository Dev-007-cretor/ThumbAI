const express    = require('express');
const router     = express.Router();
const verifying  = require('../middleware/auth');
const { upload, enrollVoice, verifyVoice, getVoiceStatus, deleteVoice } = require('../controllers/voice.controller');

// enroll needs 3 audio files
router.post('/enroll',   verifying, upload.array('audio', 3), enrollVoice);
// verify needs 1 audio file
router.post('/verify',   verifying, upload.single('audio'),   verifyVoice);
router.get('/status',    verifying, getVoiceStatus);
router.delete('/delete', verifying, deleteVoice);

module.exports = router;
