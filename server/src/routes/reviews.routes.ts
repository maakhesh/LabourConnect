import { Router, Response } from 'express';
import { db } from '../config/db.js';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const router = Router();

// Protect reviews route
router.use(requireAuth);

// Submit review
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { worker_id, booking_id, rating, comment } = req.body;
    const user = req.user!;

    if (!worker_id || !rating) {
      return res.status(400).json({ error: 'Worker ID and rating are required' });
    }

    if (!booking_id) {
      return res.status(400).json({ error: 'Booking ID is required' });
    }

    const booking = await db.getBookingById(booking_id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Backend Auth
    if (user.role === 'customer' && booking.customer_id !== user.customer_id) {
      return res.status(403).json({ error: 'Unauthorized: You did not make this booking' });
    }

    const customerId = user.customer_id || booking.customer_id;
    await db.addReview(worker_id, booking_id, Number(rating), comment || '', customerId);

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted.',
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to submit review', message: err.message });
  }
});

export default router;
