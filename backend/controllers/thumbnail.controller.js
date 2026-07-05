const fs         = require('fs');
const path       = require('path');
const mongoose   = require('mongoose');
const User       = require('../models/User');
const Thumbnail  = require('../models/Thumbnail');
const Transition = require('../models/Transcition');
const { GenAI }  = require('../config/gemini');
const redis = require('../config/redis');

async function generateThumbnail(req, res) {
    try {
        const { prompt, style } = req.body;
        if (!prompt) return res.status(400).send('Prompt cannot be empty');

        const userId = req.user.user_id;
        const user   = await User.findById(userId);

        if (user.credits <= 0)
            return res.status(402).json({ message: 'You are out of credits. Top up to generate more thumbnails.' });

        const thumbnailPrompt = `
        Create a highly engaging YouTube thumbnail.
        Topic: ${prompt}
        Style: Bright vibrant colors, high contrast, dramatic lighting, clickbait YouTube style,
        big bold composition, ultra sharp, 4K quality, cinematic lighting, modern YouTube thumbnail design.
        Composition: Subject in center, eye catching, professional digital art, trending YouTube style.
        No text inside the image.
        `;

        const response = await GenAI.models.generateContent({
            model: 'gemini-3-pro-image-preview',
            contents: thumbnailPrompt,
            config: { responseModalities: ['TEXT', 'IMAGE'] }
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const buffer   = Buffer.from(part.inlineData.data, 'base64');
                const filename = `thumbnail_${Date.now()}.png`;
                fs.writeFileSync(`uploads/${filename}`, buffer);

                const newThumbnail = new Thumbnail({ user_id: userId, prompt, imageUrl: `/uploads/${filename}`, style });
                user.credits -= 1;
                await user.save();
                await newThumbnail.save();
                // clear cache so dashboard shows new thumbnail
                const keys = await redis.keys(`thumbnails:${User_Id}:*`);
                if (keys.length > 0) await redis.del(...keys);
                await Transition.create({
                    user_id: userId,
                    type: 'thumbnail_generation',
                    amount: -1,
                    description: 'Thumbnail generated'
                });

                return res.json({ message: 'Thumbnail generated and saved', image: filename });
            }
        }
    } catch (err) {
        res.status(500).send('Something went wrong: ' + err.message);
    }
}

async function getMyThumbnails(req, res) {
    try {
        const page    = parseInt(req.query.page)  || 1;
        const limit   = parseInt(req.query.limit) || 10;
        const skip    = (page - 1) * limit;
        const user_id = new mongoose.Types.ObjectId(req.user.user_id);

        // check cache first
        const cacheKey = `thumbnails:${req.user.user_id}:${page}`;
        const cached = await redis.get(cacheKey);
        if (cached) {
            return res.json(cached);
        }

        const thumbnails = await Thumbnail.find({ user_id }).sort({ createdAt: -1 }).skip(skip).limit(limit);
        const total      = await Thumbnail.countDocuments({ user_id });

        const data = {
            currentPage:    page,
            totalPages:     Math.ceil(total / limit),
            totalThumbnail: total,
            thumbnails
        };

        // store in cache for 5 minutes
        await redis.set(cacheKey, data, { ex: 300 });

        res.json(data);
    } catch (err) {
        res.status(500).send('Something went wrong: ' + err);
    }
}

async function downloadThumbnail(req, res) {
    const thumbnail = await Thumbnail.findOne({ _id: req.params.id, user_id: req.user.user_id });
    if (!thumbnail) return res.status(404).send('Thumbnail not found');

    const filepath = path.join(__dirname, '..', thumbnail.imageUrl);
    res.download(filepath);
}

async function deleteThumbnail(req, res) {
    try {
        const thumbnail = await Thumbnail.findOne({ _id: req.params.id, user_id: req.user.user_id });
        if (!thumbnail) return res.status(404).send('Thumbnail not found');

        const deleted = await Thumbnail.findOneAndDelete({ _id: req.params.id, user_id: req.user.user_id });
        if (!deleted) return res.status(404).send('Delete operation failed');

        if (thumbnail.imageUrl && fs.existsSync(thumbnail.imageUrl)) {
            await fs.promises.unlink(thumbnail.imageUrl);
        }

        // clear cache so dashboard refreshes
        const keys = await redis.keys(`thumbnails:${req.user.user_id}:*`);
        if (keys.length > 0) await redis.del(...keys);

        res.json({ message: 'Deleted successfully', deleted });
    } catch (err) {
        res.status(500).send(`Something went wrong: ${err}`);
    }
}

async function getBuyHistory(req, res) {
    try {
        const user_id = new mongoose.Types.ObjectId(req.user.user_id);
        const history = await Transition.find({ user_id });
        res.json(history);
    } catch (err) {
        res.status(500).send(`Something went wrong: ${err}`);
    }
}

module.exports = { generateThumbnail, getMyThumbnails, downloadThumbnail, deleteThumbnail, getBuyHistory };
