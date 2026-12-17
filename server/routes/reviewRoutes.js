import express from 'express';
import {
    createReview,
    getOrganizationReviews
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Create Review
router.post('/', protect, createReview);

// Get Organization Reviews
router.get('/organization/:organizationId', protect, getOrganizationReviews);

export default router;