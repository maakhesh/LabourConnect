import { Router, Request, Response } from 'express';
import { pgPool } from '../config/db.js';
import {
  requireAuth,
  AuthenticatedRequest,
} from '../middlewares/auth.middleware.js';

const router = Router();

// ============================================================
// Format Indian phone number
// ============================================================

function formatPhoneNumber(phone: string): string {
  let cleaned = phone.replace(/[\s\-()]/g, '');

  if (!cleaned.startsWith('+')) {
    if (cleaned.startsWith('91') && cleaned.length === 12) {
      cleaned = '+' + cleaned;
    } else if (cleaned.length === 10) {
      cleaned = '+91' + cleaned;
    }
  }

  return cleaned;
}

// ============================================================
// SEND OTP - DEVELOPMENT ONLY
// ============================================================

router.post('/send-otp', async (req: Request, res: Response) => {
  const { phone_number } = req.body;

  if (!phone_number) {
    return res.status(400).json({
      error: 'Phone number is required',
    });
  }

  return res.json({
    success: true,
    message: 'Development OTP generated',
    demo_otp: '123456',
  });
});

// ============================================================
// VERIFY OTP - DEVELOPMENT ONLY
// ============================================================

router.post('/verify-otp', async (req: Request, res: Response) => {
  const { phone_number, otp } = req.body;

  // Check input
  if (!phone_number || !otp) {
    return res.status(400).json({
      error: 'Phone number and OTP are required',
    });
  }

  // Development OTP
  if (otp !== '123456') {
    return res.status(400).json({
      error: 'Invalid OTP. Use 123456 for development.',
    });
  }

  // Check database
  if (!pgPool) {
    return res.status(500).json({
      error: 'Database connection not available',
    });
  }

  try {
    const e164Phone = formatPhoneNumber(phone_number);

    // ========================================================
    // Find existing user
    // ========================================================

    const userRes = await pgPool.query(
      `SELECT id, phone_number, role
       FROM public.users
       WHERE phone_number = $1`,
      [e164Phone]
    );

    let userId: string;
    let role = 'customer';

    // ========================================================
    // Existing user
    // ========================================================

    if (userRes.rows.length > 0) {
      userId = userRes.rows[0].id;
      role = userRes.rows[0].role || 'customer';

      console.log('Existing development user:', userId);
    }

    // ========================================================
    // New user
    // ========================================================

    else {
      const newUserRes = await pgPool.query(
        `INSERT INTO public.users
          (id, phone_number, role)
         VALUES
          (gen_random_uuid(), $1, 'customer')
         RETURNING id, phone_number, role`,
        [e164Phone]
      );

      userId = newUserRes.rows[0].id;
      role = 'customer';

      console.log('New development user created:', userId);
    }

    // ========================================================
    // Find customer profile
    // ========================================================

    const customerRes = await pgPool.query(
      `SELECT
         c.*,
         u.phone_number,
         u.role
       FROM public.customers c
       JOIN public.users u
         ON c.user_id = u.id
       WHERE c.user_id = $1`,
      [userId]
    );

    let customerProfile = customerRes.rows[0];

    // ========================================================
    // Create customer profile if it doesn't exist
    // ========================================================

    if (!customerProfile) {
      const newCustomerRes = await pgPool.query(
        `INSERT INTO public.customers
          (id, user_id, full_name, email)
         VALUES
          (gen_random_uuid(), $1, $2, $3)
         RETURNING *`,
        [
          userId,
          `User ${userId.substring(0, 8)}`,
          null,
        ]
      );

      customerProfile = newCustomerRes.rows[0];

      console.log(
        'New customer profile created:',
        customerProfile.id
      );
    }

    // ========================================================
    // Development authentication token
    // ========================================================

    const devToken = `dev-${userId}`;

    return res.json({
      success: true,
      message: 'Development authentication successful',
      token: devToken,
      customer: {
        ...customerProfile,
        phone_number: e164Phone,
        role,
      },
    });
  } catch (err: any) {
    console.error(
      'Development OTP verification error:',
      err
    );

    return res.status(500).json({
      error: 'OTP verification failed',
      message: err.message,
    });
  }
});

// ============================================================
// GET PROFILE
// ============================================================

router.get(
  '/profile',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: 'Authentication required',
        });
      }

      if (!pgPool) {
        return res.status(500).json({
          error: 'Database connection not available',
        });
      }

      const userRes = await pgPool.query(
        `SELECT
           u.id,
           u.phone_number,
           u.role,
           c.id AS customer_id,
           c.full_name AS customer_name,
           c.email AS customer_email,
           c.avatar_url AS customer_avatar,
           w.id AS worker_id,
           w.full_name AS worker_name,
           w.is_verified,
           w.is_available,
           w.rating
         FROM public.users u
         LEFT JOIN public.customers c
           ON u.id = c.user_id
         LEFT JOIN public.workers w
           ON u.id = w.user_id
         WHERE u.id = $1`,
        [req.user.id]
      );

      if (userRes.rows.length === 0) {
        return res.status(404).json({
          error: 'User profile not found',
        });
      }

      return res.json({
        success: true,
        user: userRes.rows[0],
      });
    } catch (err: any) {
      console.error('Get profile DB error:', err);

      return res.status(500).json({
        error: 'Failed to get user profile',
        message: err.message,
      });
    }
  }
);

// ============================================================
// LOGOUT
// ============================================================

router.post('/logout', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

// ============================================================
// EXPORT
// ============================================================

export default router;