import express, { Request, Response } from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

// Load .env.local variables
function loadEnv() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let val = match[2] || '';
        const commentIdx = val.indexOf('#');
        if (commentIdx !== -1) {
          val = val.substring(0, commentIdx);
        }
        val = val.trim();
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.substring(1, val.length - 1);
        } else if (val.startsWith("'") && val.endsWith("'")) {
          val = val.substring(1, val.length - 1);
        }
        process.env[key] = val;
      }
    }
    console.log('[ENV] Loaded settings from .env.local');
  } else {
    console.log('[ENV] No .env.local found. Using fallback values.');
  }
}
loadEnv();

const app = express();
const PORT = 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// In-Memory OTP Store
// Maps email -> { otp, expiresAt }
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

// API Route: Send OTP Email
app.post('/api/auth/forgot-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ error: 'Email address is required' });
      return;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 mins

    otpStore.set(email.toLowerCase(), { otp, expiresAt });

    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (smtpHost && smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: { user: smtpUser, pass: smtpPass },
        });

        const mailOptions = {
          from: process.env.SMTP_FROM || `"Dayflow Security" <${smtpUser}>`,
          to: email,
          subject: 'Reset Password - Verification OTP Code',
          text: `Your password reset verification code is: ${otp}. It will expire in 10 minutes.`,
          html: `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 25px; border-radius: 12px; background-color: #f8fafc; color: #1e293b; border: 1px solid #e2e8f0;">
              <h2 style="color: #604058; text-align: center; margin-bottom: 20px;">Reset Your Password</h2>
              <p>We received a request to verify your identity to reset your account password.</p>
              <p>Please use the following One-Time Password (OTP) to proceed with the verification:</p>
              <div style="text-align: center; margin: 30px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #604058; background-color: #f1f5f9; padding: 12px 24px; border-radius: 8px; border: 1px solid #cbd5e1; display: inline-block;">${otp}</span>
              </div>
              <p style="font-size: 13px; color: #64748b; text-align: center;">This code is valid for <strong>10 minutes</strong>. If you did not initiate this request, you can ignore this email.</p>
            </div>
          `,
        };

        await transporter.sendMail(mailOptions);
        console.log(`[SMTP] Verification OTP email dispatched to ${email}`);

        res.json({
          message: 'Verification OTP has been sent to your email address.',
          smtpSuccess: true,
        });
      } catch (smtpError) {
        console.error('[SMTP] Failed to send email via SMTP:', smtpError);
        console.log('\n======================================');
        console.log(`[SMTP FAIL FALLBACK] Verification OTP for ${email}: ${otp}`);
        console.log('======================================\n');

        res.json({
          message: 'SMTP dispatch failed. OTP printed to server terminal.',
          otpDebug: otp,
          smtpSuccess: false,
        });
      }
    } else {
      console.log('\n======================================');
      console.log(`[DEV MODE] SMTP not configured. OTP code for ${email}: ${otp}`);
      console.log('======================================\n');

      res.json({
        message: 'SMTP credentials not configured in .env.local. OTP printed to server terminal.',
        otpDebug: otp,
        smtpSuccess: false,
      });
    }
  } catch (err) {
    console.error('Forgot password API error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API Route: Verify OTP Code
app.post('/api/auth/verify-otp', (req: Request, res: Response): void => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({ error: 'Email and OTP code are required' });
      return;
    }

    const record = otpStore.get(email.toLowerCase());

    if (!record) {
      res.status(400).json({ error: 'No active OTP verification session found for this email' });
      return;
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(email.toLowerCase());
      res.status(400).json({ error: 'OTP code has expired. Please request a new one.' });
      return;
    }

    if (record.otp !== otp.trim()) {
      res.status(400).json({ error: 'Invalid OTP verification code' });
      return;
    }

    // Success: delete OTP so it can't be reused
    otpStore.delete(email.toLowerCase());

    res.json({ message: 'OTP verified successfully' });
  } catch (err) {
    console.error('Verify OTP API error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 [BACKEND SERVER] Listening at http://localhost:${PORT}`);
  console.log(`🔑 [BACKEND SERVER] Standalone verification endpoints active\n`);
});
