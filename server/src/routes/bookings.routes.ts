import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Get bookings with optional status filter (ALL, ACTIVE, UPCOMING, COMPLETED, CANCELLED)
router.get('/', (req: Request, res: Response) => {
  const { status } = req.query;
  const bookings = db.getBookings(status as string);

  return res.json({
    success: true,
    count: bookings.length,
    bookings,
  });
});

// Get single booking by ID or Code
router.get('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const booking = db.getBookingById(id);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  return res.json({
    success: true,
    booking,
  });
});

// Create new booking
router.post('/', (req: Request, res: Response) => {
  const {
    worker_id,
    worker_name,
    worker_avatar,
    worker_rating,
    service_id,
    service_name,
    service_icon,
    problem_description,
    ai_assessment,
    photos,
    preferred_date,
    preferred_time_slot,
    urgency,
    address,
    min_est_price,
    max_est_price,
  } = req.body;

  if (!service_id || !problem_description) {
    return res.status(400).json({ error: 'Service and problem description are required' });
  }

  const booking = db.createBooking({
    worker_id,
    worker_name,
    worker_avatar,
    worker_rating,
    service_id,
    service_name,
    service_icon,
    problem_description,
    ai_assessment,
    photos,
    preferred_date,
    preferred_time_slot,
    urgency,
    address,
    min_est_price,
    max_est_price,
  });

  return res.status(201).json({
    success: true,
    message: 'Booking created successfully',
    booking,
  });
});

// Update booking status in state machine
router.patch('/:id/status', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const { status, note } = req.body;

  const validStatuses = [
    'PENDING',
    'WORKER_NOTIFIED',
    'ACCEPTED',
    'REJECTED',
    'REMATCHING',
    'WORKER_TRAVELLING',
    'WORKER_ARRIVED',
    'WORK_STARTED',
    'WORK_COMPLETED',
    'CANCELLED',
  ];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid booking status provided' });
  }

  const updatedBooking = db.updateBookingStatus(id, status, note);

  if (!updatedBooking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  return res.json({
    success: true,
    message: `Status updated to ${status}`,
    booking: updatedBooking,
  });
});

// Rematch booking (Worker rejection fallback)
router.post('/:id/rematch', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const result = db.rematchBooking(id);

  if (!result) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  return res.json({
    success: result.success,
    booking: result.booking,
    newWorker: (result as any).newWorker,
    message: (result as any).message || 'Rematched successfully',
  });
});

export default router;
