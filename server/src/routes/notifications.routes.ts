import { Router, Request, Response } from 'express';
import { db } from '../config/db.js';

const router = Router();

// Get all notifications
router.get('/', (_req: Request, res: Response) => {
  const notifications = db.getNotifications();
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return res.json({
    success: true,
    unread_count: unreadCount,
    notifications,
  });
});

// Mark all notifications as read
router.post('/mark-read', (_req: Request, res: Response) => {
  db.markAllNotificationsRead();
  return res.json({
    success: true,
    message: 'All notifications marked as read',
  });
});

export default router;
