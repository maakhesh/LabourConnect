import { Router, Response } from 'express';
import { db } from '../config/db.js';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const router = Router();

// Protect all booking routes
router.use(requireAuth);

const VALID_STATUSES = [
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

// Helper to validate state transitions
function isValidTransition(currentStatus: string, nextStatus: string): boolean {
  if (currentStatus === nextStatus) return true;
  
  if (currentStatus === 'WORK_COMPLETED' || currentStatus === 'CANCELLED') {
    return false;
  }

  const transitions: Record<string, string[]> = {
    'PENDING': ['ACCEPTED', 'REJECTED', 'CANCELLED', 'WORKER_NOTIFIED'],
    'WORKER_NOTIFIED': ['ACCEPTED', 'REJECTED', 'CANCELLED'],
    'ACCEPTED': ['WORKER_TRAVELLING', 'CANCELLED'],
    'REMATCHING': ['ACCEPTED', 'REJECTED'],
    'WORKER_TRAVELLING': ['WORKER_ARRIVED', 'REMATCHING'],
    'WORKER_ARRIVED': ['WORK_STARTED'],
    'WORK_STARTED': ['WORK_COMPLETED'],
  };

  return (transitions[currentStatus] || []).includes(nextStatus);
}

// Get bookings with optional status filter (ALL, ACTIVE, UPCOMING, COMPLETED, CANCELLED)
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status } = req.query;
    const userId = req.user!.id;
    const role = req.user!.role;

    const bookings = await db.getBookings(userId, role, status as string);

    return res.json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch bookings', message: err.message });
  }
});

// Get single booking by ID or Code
router.get('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const userId = req.user!.id;
    const role = req.user!.role;

    const booking = await db.getBookingById(id, userId, role);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    return res.json({
      success: true,
      booking,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch booking', message: err.message });
  }
});

// Create new booking
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const customerId = req.user?.customer_id;
    if (!customerId) {
      return res.status(403).json({ error: 'Only customers can create bookings' });
    }

    const {
      worker_id,
      service_id,
      problem_description,
      ai_assessment,
      photos,
      preferred_date,
      preferred_time_slot,
      urgency,
      address_id,
    } = req.body;

    if (!service_id || !problem_description) {
      return res.status(400).json({ error: 'Service and problem description are required' });
    }

    const booking = await db.createBooking(customerId, {
      worker_id,
      service_id,
      problem_description,
      ai_assessment,
      photos,
      preferred_date,
      preferred_time_slot,
      urgency,
      address_id,
    });

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to create booking', message: err.message });
  }
});

// Update booking status in state machine with strict backend validation
router.patch('/:id/status', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { status, note } = req.body;
    const user = req.user!;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status provided' });
    }

    const booking = await db.getBookingById(id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Backend authorization separation from RLS
    if (user.role === 'customer') {
      if (booking.customer_id !== user.customer_id) {
        return res.status(403).json({ error: 'Unauthorized: You do not own this booking' });
      }
      if (status !== 'CANCELLED') {
        return res.status(403).json({ error: 'Forbidden: Customers are only permitted to cancel bookings' });
      }
      if (booking.status !== 'PENDING' && booking.status !== 'ACCEPTED') {
        return res.status(400).json({ error: 'Invalid operation: Booking cannot be cancelled at this stage' });
      }
    } else if (user.role === 'worker') {
      if (booking.worker_id !== user.worker_id) {
        return res.status(403).json({ error: 'Unauthorized: You are not assigned to this booking' });
      }
      if (!isValidTransition(booking.status, status)) {
        return res.status(400).json({
          error: `Invalid status transition: Cannot transition from ${booking.status} to ${status}`,
        });
      }
    } else if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized role' });
    }

    const updatedBooking = await db.updateBookingStatus(booking.id, status, note);
    if (!updatedBooking) {
      return res.status(500).json({ error: 'Failed to update booking status' });
    }

    return res.json({
      success: true,
      message: `Status updated to ${status}`,
      booking: updatedBooking,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Status update failed', message: err.message });
  }
});

// Rematch booking (Worker rejection fallback)
router.post('/:id/rematch', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const user = req.user!;

    const booking = await db.getBookingById(id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (
      user.role === 'customer' && booking.customer_id !== user.customer_id ||
      user.role === 'worker' && booking.worker_id !== user.worker_id
    ) {
      return res.status(403).json({ error: 'Unauthorized to trigger rematching' });
    }

    const result = await db.rematchBooking(booking.id);
    if (!result) {
      return res.status(500).json({ error: 'Rematch operation failed' });
    }

    return res.json({
      success: result.success,
      booking: result.booking,
      newWorker: (result as any).newWorker,
      message: (result as any).message || 'Rematched successfully',
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to rematch booking', message: err.message });
  }
});

export default router;
