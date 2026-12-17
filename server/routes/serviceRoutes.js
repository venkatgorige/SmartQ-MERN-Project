import express from 'express';
import {
    createService,
    getServices
} from '../controllers/serviceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Only Organization Admin can create services
router.post(
    '/',
    protect,
    authorizeRoles('OrganizationAdmin'),
    createService
);

// Logged-in users can view services
router.get('/', protect, getServices);

export default router;