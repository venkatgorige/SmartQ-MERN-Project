import express from 'express';
import {
    createBranch,
    getBranches
} from '../controllers/branchController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Only Organization Admin can create branches
router.post(
    '/',
    protect,
    authorizeRoles('OrganizationAdmin'),
    createBranch
);

// Logged-in users can view branches
router.get('/', protect, getBranches);

export default router;