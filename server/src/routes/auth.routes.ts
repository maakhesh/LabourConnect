import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Send OTP
router.post('/send-otp', (req: Request, res: Response) => {
  const { phone_number } = req.body;
  if (!phone_number) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  // In production, integration with SMS gateway (e.g. Twilio, MSG91) happens here.
  // For prototype/demo, demo OTP is provided.
  return res.json({
    success: true,
    message: `Verification code sent to ${phone_number}`,
    demo_otp: '123456',
  });
});

// Verify OTP
router.post('/verify-otp', (req: Request, res: Response) => {
  const { phone_number, otp } = req.body;

  if (!phone_number || !otp) {
    return res.status(400).json({ error: 'Phone number and OTP are required' });
  }

  // Accept any 6 digit OTP or '123456' for smooth testing
  if (otp.length !== 6 && otp !== '123456') {
    return res.status(400).json({ error: 'Please enter a valid 6-digit OTP' });
  }

  // If user phone is different from default, update phone
  db.customer.phone_number = phone_number;

  const mockToken = `jwt_token_${Buffer.from(phone_number).toString('base64')}_${Date.now()}`;

  return res.json({
    success: true,
    message: 'Authentication successful',
    token: mockToken,
    customer: db.customer,
  });
});

// Get current user
router.get('/me', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    customer: db.customer,
  });
});

// Update Profile
router.put('/profile', (req: Request, res: Response) => {
  const { full_name, email, avatar_url } = req.body;
  if (full_name) db.customer.full_name = full_name;
  if (email) db.customer.email = email;
  if (avatar_url) db.customer.avatar_url = avatar_url;

  return res.json({
    success: true,
    customer: db.customer,
  });
});

// Logout
router.post('/logout', (_req: Request, res: Response) => {
  return res.json({ success: true, message: 'Logged out successfully' });
});

export default router;
