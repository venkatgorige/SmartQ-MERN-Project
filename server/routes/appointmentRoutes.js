import express from 'express';

import {
    bookAppointment,
    getMyAppointments,
    getStaffAppointments,
    cancelAppointment,
    rescheduleAppointment
} from '../controllers/appointmentController.js';

import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Book Appointment - Customer
router.post('/book', protect, authorizeRoles('Customer'), bookAppointment);

// Get My Appointments - Customer
router.get('/my', protect, authorizeRoles('Customer'), getMyAppointments);

// Get Assigned Appointments - Staff
router.get(
    '/staff',
    protect,
    authorizeRoles('Staff'),
    getStaffAppointments
);

// Reschedule Appointment - Customer
router.put(
    '/:id/reschedule',
    protect,
    authorizeRoles('Customer'),
    rescheduleAppointment
);

// Cancel Appointment - Customer
router.put(
    '/:id/cancel',
    protect,
    authorizeRoles('Customer'),
    cancelAppointment
);

export default router;