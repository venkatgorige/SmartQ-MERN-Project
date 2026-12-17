import express from 'express';
import {
    getOrganizationDashboard
} from '../controllers/organizationAdminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Organization Admin Dashboard
router.get(
    '/dashboard',
    protect,
    authorizeRoles('OrganizationAdmin'),
    getOrganizationDashboard
);

export default router;