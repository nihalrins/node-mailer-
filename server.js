import express from 'express';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

import connectDB from './config/db.js';
import OTP from './model/OTP.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

connectDB();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

app.post('/send-otp', async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await OTP.deleteMany({ email });
        await OTP.create({ email, otp, expiresAt });

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Your OTP verification code',
            html: `
                <h2>Email Verification</h2>
                <p>Your OTP is:</p>
                <h1>${otp}</h1>
                <p>This code expires in 5 minutes.</p>
            `
        });

        return res.status(200).json({ message: 'OTP sent to your email' });
    } catch (error) {
        console.error('send-otp error:', error);
        return res.status(500).json({ message: 'Failed to send OTP' });
    }
});

app.post('/verify-otp', async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const otp = req.body.otp?.trim();

        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and OTP are required' });
        }

        const record = await OTP.findOne({ email, otp });
        if (!record) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        if (record.expiresAt < new Date()) {
            await OTP.deleteMany({ email });
            return res.status(400).json({ message: 'OTP has expired' });
        }

        await OTP.deleteMany({ email });
        return res.status(200).json({ message: 'OTP verified successfully' });
    } catch (error) {
        console.error('verify-otp error:', error);
        return res.status(500).json({ message: 'Failed to verify OTP' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});