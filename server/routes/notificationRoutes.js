import express from 'express';
import {
    getMyNotifications,
    markNotificationRead,
    markAllNotificationsRead
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get My Notifications
router.get('/my', protect, getMyNotifications);

// Mark One Notification as Read
router.put('/:id/read', protect, markNotificationRead);

// Mark All Notifications as Read
router.put('/read-all', protect, markAllNotificationsRead);

export default router;