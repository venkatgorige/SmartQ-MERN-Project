import express from 'express';
import {
    getOrganizationAnalytics
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Organization Analytics
router.get(
    '/:organizationId',
    protect,
    authorizeRoles('SuperAdmin', 'OrganizationAdmin'),
    getOrganizationAnalytics
);

export default router;