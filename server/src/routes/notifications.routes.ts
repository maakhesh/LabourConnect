import { Router, Response } from 'express';
import { db } from '../config/db.js';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth.middleware.js';

const router = Router();

// Protect all notification routes
router.use(requireAuth);

// Get all notifications for current user
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const notifications = await db.getNotifications(userId);
    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return res.json({
      success: true,
      unread_count: unreadCount,
      notifications,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch notifications', message: err.message });
  }
});

// Mark all notifications as read for current user
router.post('/mark-read', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    await db.markAllNotificationsRead(userId);
    return res.json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to mark notifications as read', message: err.message });
  }
});

export default router;
