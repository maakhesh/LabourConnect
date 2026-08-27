import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Process payment (Simulated gateway for prototype)
router.post('/process', (req: Request, res: Response) => {
  const {
    booking_id,
    amount = 49,
    payment_method = 'UPI',
    upi_app,
  } = req.body;

  const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

  // If booking ID provided, update booking state
  let booking = null;
  if (booking_id) {
    booking = db.getBookingById(booking_id);
    if (booking && booking.status === 'PENDING') {
      db.updateBookingStatus(booking.id, 'WORKER_NOTIFIED', '₹49 inspection fee received. Worker notified.');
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
});

export default router;
