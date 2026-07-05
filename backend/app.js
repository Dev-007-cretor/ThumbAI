const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
require('dotenv').config();
require('./config/db');

const authRoutes      = require('./routes/auth.routes');
const thumbnailRoutes = require('./routes/thumbnail.routes');
const creditRoutes    = require('./routes/credit.routes');
const paymentRoutes = require('./routes/payment.routes');
const otpRoutes = require('./routes/otp.routes');
const voiceroutes= require('./routes/voice.routes');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({origin:"http://localhost:5173",credentials:true}));
app.use(cookieParser());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.get('/', (req, res) => res.send('hello world'));

app.use('/auth',authRoutes);
app.use('/auth', otpRoutes);
app.use('/thumbnail', thumbnailRoutes);
app.use('/credits',   creditRoutes);
app.use('/payment',paymentRoutes);
app.use('/voice',voiceroutes);


app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
