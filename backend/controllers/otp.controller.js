const crypto = require('crypto');
const jwt  = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const transpoter = require('../config/mailer');

async function sendOtp(req,res){
    
    try{
        const {email} = req.body;
        if(!email) res.status(400).send("email is empty!");
        const otp = Math.floor(1000+Math.random()*9000).toString();
        const otpExpiry =  new Date(Date.now()+10*60*1000);
        
        let user = await User.findOne({email});
        if(!user){
            const username = email.split('@')[0]+Math.floor(Math.random()*100);
            user = new User({
                username,
                email,
                password:crypto.randomBytes(16).toString('hex'),
                otp,
                otpExpiry
            });
        }else{
            user.otp=otp;
            user.otpExpiry=otpExpiry;
        }
        await user.save();
        await transpoter.sendMail({
          from:`"ThumAI",<${process.env.EMAIL}>`,
          to:email,
          subject:"Your OTP Code",
          html:`
            <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px; background: #f9f9f9; border-radius: 10px;">
                    <h2 style="color: #7c3aed; text-align: center;">ThumbAI</h2>
                    <p style="color: #444;">Your OTP code is:</p>
                    <div style="font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #7c3aed; text-align: center; padding: 20px; background: white; border-radius: 8px; border: 2px dashed #7c3aed;">
                        ${otp}
                    </div>
                    <p style="color: #888; font-size: 13px; text-align: center; margin-top: 15px;">This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
             </div>
          `
        });
        res.json({"meassage":"OTP Send To Your Email"});
    }catch(err){
       console.log(err);
       res.status(500).send(`Something went wrong`+err.meassage);
    }
}

async function verifyOtp(req, res) {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required" });

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        // check OTP
        if (user.otp !== otp)
            return res.status(400).json({ message: "Invalid OTP" });

        // check expiry
        if (user.otpExpiry < new Date())
            return res.status(400).json({ message: "OTP expired. Request a new one" });

        // clear OTP
        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        // generate JWT
        const token = jwt.sign(
            { user_id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.cookie('token', token, {
            httpOnly: true,
            secure: false,
            sameSite: true,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({ message: "Login successful", token });
    } catch (err) {
        console.log(err.meassage);
        res.status(500).send("Something went wrong: " + err.message);
    }
}

async function sendResetOtp(req, res) {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "No account found with this email" });

        // generate OTP
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        user.otp = otp;
        user.otpExpiry = otpExpiry;
        await user.save();

        // send email
        await transpoter.sendMail({
            from: `"ThumbAI" <${process.env.EMAIL}>`,
            to: email,
            subject: "Reset Your ThumbAI Password",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px; background: #f9f9f9; border-radius: 10px;">
                    <h2 style="color: #7c3aed; text-align: center;">ThumbAI</h2>
                    <p style="color: #444;">Your password reset OTP is:</p>
                    <div style="font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #7c3aed; text-align: center; padding: 20px; background: white; border-radius: 8px; border: 2px dashed #7c3aed;">
                        ${otp}
                    </div>
                    <p style="color: #888; font-size: 13px; text-align: center; margin-top: 15px;">This OTP is valid for <strong>10 minutes</strong>. If you did not request this, ignore this email.</p>
                </div>
            `
        });

        res.json({ message: "Password reset OTP sent to your email" });
    } catch (err) {
        console.log(err);
        res.status(500).send("Something went wrong: " + err.message);
    }
}

async function resetPassword(req, res) {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword)
            return res.status(400).json({ message: "All fields are required" });

        // strong password check
        const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!strongPassword.test(newPassword))
            return res.status(400).json({ message: "Password must be at least 8 characters with uppercase, lowercase, number and special character" });

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        // check OTP
        if (user.otp !== otp)
            return res.status(400).json({ message: "Invalid OTP" });

        // check expiry
        if (user.otpExpiry < new Date())
            return res.status(400).json({ message: "OTP expired. Request a new one" });

        // hash new password
        const hashpassword = await bcrypt.hash(newPassword, 10);
        user.password = hashpassword;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();

        res.json({ message: "Password reset successful. Please login with your new password." });
    } catch (err) {
        res.status(500).send("Something went wrong: " + err.message);
    }
}

module.exports = { sendOtp, verifyOtp,sendResetOtp,resetPassword };