import { Router, Response } from 'express';
import { db, pgPool } from '../config/db.js';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const router = Router();

// Protect payments routes
router.use(requireAuth);

// Process payment (Simulated gateway for prototype)
router.post('/process', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      booking_id,
      amount = 49,
      payment_method = 'UPI',
      upi_app,
    } = req.body;

    const user = req.user!;
    const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    let booking: any = null;
    if (booking_id) {
      booking = await db.getBookingById(booking_id);
      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' });
      }

      // Backend verification
      if (user.role === 'customer' && booking.customer_id !== user.customer_id) {
        return res.status(403).json({ error: 'Unauthorized: You do not own this booking' });
      }

      if (booking.status === 'PENDING') {
        booking = await db.updateBookingStatus(
          booking.id, 
          'WORKER_NOTIFIED', 
          '₹49 inspection fee received. Worker notified.'
        );
      }
      
      if (pgPool && booking) {
        try {
          await pgPool.query(
            `INSERT INTO public.payments (booking_id, payment_type, amount, payment_method, transaction_id, status)
             VALUES ($1, 'BOOKING_FEE', $2, $3, $4, 'SUCCESS')`,
            [booking.id, amount, `${payment_method}${upi_app ? ` (${upi_app})` : ''}`, transactionId]
          );
        } catch (dbErr) {
          console.error('Failed to log payment transaction to database:', dbErr);
        }
      }
    }

    return res.json({
      success: true,
      message: 'Payment processed successfully',
      transaction: {
        transaction_id: transactionId,
        amount,
        payment_method: `${payment_method}${upi_app ? ` (${upi_app})` : ''}`,
        status: 'SUCCESS',
        timestamp: new Date().toISOString(),
      },
      booking,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to process payment', message: err.message });
  }
});

export default router;
