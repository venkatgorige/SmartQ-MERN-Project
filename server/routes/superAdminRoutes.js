import express from 'express';
import {
    getPendingApplications,
    approveApplication,
    rejectApplication,
    createOrganizationAdmin
} from '../controllers/superAdminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Super Admin Only
router.get(
    '/applications/pending',
    protect,
    authorizeRoles('SuperAdmin'),
    getPendingApplications
);

router.put(
    '/applications/:id/approve',
    protect,
    authorizeRoles('SuperAdmin'),
    approveApplication
);

router.put(
    '/applications/:id/reject',
    protect,
    authorizeRoles('SuperAdmin'),
    rejectApplication
);
// Create Organization Admin
router.post(
    '/organization-admins',
    protect,
    authorizeRoles('SuperAdmin'),
    createOrganizationAdmin
);
export default router;