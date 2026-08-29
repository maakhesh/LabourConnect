import { Request, Response, NextFunction } from 'express';
import { pgPool } from '../config/db.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    phone_number?: string;
    role?: string;
    customer_id?: string;
    worker_id?: string;
  };
}

// Read cookies from request
function parseCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};

  if (!cookieHeader) {
    return cookies;
  }

  cookieHeader.split(';').forEach((cookie) => {
    const [key, ...valueParts] = cookie.trim().split('=');

    if (key) {
      cookies[key] = decodeURIComponent(valueParts.join('='));
    }
  });

  return cookies;
}

// Check whether a string is a valid UUID
function isValidUUID(value: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  return uuidRegex.test(value);
}

// Development authentication middleware
export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    // 1. Get token from cookie or Authorization header
    let token: string | null = null;

    const cookies = parseCookies(req.headers.cookie);

    if (cookies.token) {
      token = cookies.token;
    }

    if (
      !token &&
      req.headers.authorization?.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.substring(7).trim();
    }

    // No token
    if (!token) {
      return res.status(401).json({
        error: 'Authentication required: No token provided',
      });
    }

    // 2. Development authentication
    //
    // Development tokens created by /verify-otp look like:
    //
    // dev-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    //
    if (token.startsWith('dev-')) {
      const userId = token.substring(4);

      console.log('Development authentication:', userId);

      // Validate UUID before sending it to PostgreSQL
      if (!isValidUUID(userId)) {
        return res.status(401).json({
          error: 'Invalid development authentication token',
        });
      }

      if (!pgPool) {
        return res.status(500).json({
          error: 'Database pool not initialized',
        });
      }

      // Find the authenticated user and their profile
      const userRes = await pgPool.query(
        `SELECT
          u.id,
          u.phone_number,
          u.role,
          c.id AS customer_id,
          w.id AS worker_id
        FROM public.users u
        LEFT JOIN public.customers c
          ON u.id = c.user_id
        LEFT JOIN public.workers w
          ON u.id = w.user_id
        WHERE u.id = $1`,
        [userId]
      );

      // User does not exist
      if (userRes.rows.length === 0) {
        return res.status(401).json({
          error: 'User profile not found',
        });
      }

      const row = userRes.rows[0];

      // Attach authenticated user to request
      req.user = {
        id: row.id,
        phone_number: row.phone_number,
        role: row.role,
        customer_id: row.customer_id || undefined,
        worker_id: row.worker_id || undefined,
      };

      console.log('Authenticated user:', req.user);

      return next();
    }

    // 3. Real JWT authentication
    //
    // We are currently using development authentication.
    // Real Supabase/JWT authentication can be added later.
    return res.status(401).json({
      error: 'Invalid or unsupported authentication token',
    });

  } catch (err: any) {
    console.error('Authentication middleware error:', err);

    return res.status(500).json({
      error: 'Internal server error during authentication',
    });
  }
}