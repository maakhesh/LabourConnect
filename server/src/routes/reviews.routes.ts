import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Submit review
router.post('/', (req: Request, res: Response) => {
  const { worker_id, booking_id, rating, comment } = req.body;

  if (!worker_id || !rating) {
    return res.status(400).json({ error: 'Worker ID and rating are required' });
  }

  const result = db.addReview(worker_id, booking_id, Number(rating), comment || '');

  return res.status(201).json({
    success: true,
    message: 'Thank you! Your review has been submitted.',
  });
});

export default router;
