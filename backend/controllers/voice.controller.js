const { spawn }  = require('child_process');
const path       = require('path');
const fs         = require('fs');
const multer     = require('multer');
const User       = require('../models/User');

const PYTHON_PATH  = 'python';
const SCRIPTS_DIR  = path.join(__dirname, '../voice_biometric');
const VOICE_UPLOAD = path.join(__dirname, '../uploads/voice_temp');

// create temp folder if not exists
if (!fs.existsSync(VOICE_UPLOAD)) fs.mkdirSync(VOICE_UPLOAD, { recursive: true });

// multer config for audio files
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, VOICE_UPLOAD),
    filename:    (req, file, cb) => cb(null, `voice_${Date.now()}_${Math.random().toString(36).slice(2)}.webm`)
});
const upload = multer({ storage });

function runPython(script, args = []) {
    return new Promise((resolve, reject) => {
        const proc = spawn(PYTHON_PATH, [path.join(SCRIPTS_DIR, script), ...args]);

        let output = '';
        proc.stdout.on('data', (data) => {
            const lines = data.toString().split('\n');
            lines.forEach(line => {
                line = line.trim();
                if (!line) return;
                if (line.startsWith('{')) output = line;
                else console.log('[Python]:', line);
            });
        });

        proc.stderr.on('data', (data) => console.error('[Python Error]:', data.toString()));

        proc.on('close', () => {
            try {
                resolve(JSON.parse(output));
            } catch {
                reject(new Error('Failed to parse Python output: ' + output));
            }
        });
    });
}

function cleanupFiles(files) {
    files.forEach(f => {
        if (fs.existsSync(f)) fs.unlinkSync(f);
    });
}

// Enroll - receive 3 audio files from frontend
async function enrollVoice(req, res) {
    const files = req.files?.map(f => f.path) || [];
    try {
        if (!files.length) return res.status(400).json({ message: 'No audio files received' });
        if (files.length < 3) return res.status(400).json({ message: 'Need 3 voice samples' });

        const filesJson = JSON.stringify(files);
        const result    = await runPython('enroll.py', [filesJson]);

        cleanupFiles(files);

        if (!result.success) return res.status(500).json({ message: result.error });

        await User.findByIdAndUpdate(req.user.user_id, {
            voiceprint:      result.voiceprint,
            isVoiceEnrolled: true
        });

        res.json({ message: 'Voice enrolled successfully!', enrolled: true });
    } catch (err) {
        cleanupFiles(files);
        res.status(500).json({ message: 'Something went wrong: ' + err.message });
    }
}

// Verify - receive 1 audio file from frontend
async function verifyVoice(req, res) {
    const file = req.file?.path;
    try {
        const user = await User.findById(req.user.user_id);

        if (!user.isVoiceEnrolled || !user.voiceprint)
            return res.status(400).json({ message: 'Voice not enrolled', enrolled: false });

        if (!file) return res.status(400).json({ message: 'No audio file received' });

        const voiceprintJson = JSON.stringify(user.voiceprint);
        const result         = await runPython('verify.py', [file, voiceprintJson]);

        if (file && fs.existsSync(file)) fs.unlinkSync(file);

        if (!result.success) return res.status(500).json({ message: result.error });

        res.json({
            match:     result.match,
            score:     result.score,
            threshold: result.threshold,
            message:   result.match ? 'Voice verified!' : 'Voice not recognized'
        });
    } catch (err) {
        if (file && fs.existsSync(file)) fs.unlinkSync(file);
        res.status(500).json({ message: 'Something went wrong: ' + err.message });
    }
}

async function getVoiceStatus(req, res) {
    try {
        const user = await User.findById(req.user.user_id).select('isVoiceEnrolled');
        res.json({ enrolled: user.isVoiceEnrolled });
    } catch (err) {
        res.status(500).json({ message: 'Something went wrong' });
    }
}

async function deleteVoice(req, res) {
    try {
        await User.findByIdAndUpdate(req.user.user_id, {
            voiceprint:      null,
            isVoiceEnrolled: false
        });
        res.json({ message: 'Voiceprint deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Something went wrong' });
    }
}

module.exports = { upload, enrollVoice, verifyVoice, getVoiceStatus, deleteVoice };
