import express from 'express';
import {
    createOrganization,
    getOrganizations
} from '../controllers/organizationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Submit Organization Application
router.post('/', protect, createOrganization);

// Get Organizations
router.get('/', protect, getOrganizations);

export default router;