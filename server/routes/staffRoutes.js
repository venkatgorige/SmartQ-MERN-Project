import express from 'express';
import {
    createStaffUser,
    createStaff,
    getStaff
} from '../controllers/staffController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();
// Create Staff User Account
router.post(
    '/register',
    protect,
    authorizeRoles('OrganizationAdmin'),
    createStaffUser
);
// Only Organization Admin can create staff
router.post(
    '/',
    protect,
    authorizeRoles('OrganizationAdmin'),
    createStaff
);

// Logged-in users can view staff
router.get('/', protect, getStaff);

export default router;



