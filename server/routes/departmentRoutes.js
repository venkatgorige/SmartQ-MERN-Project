import express from 'express';
import {
    createDepartment,
    getDepartments
} from '../controllers/departmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Only Organization Admin can create departments
router.post(
    '/',
    protect,
    authorizeRoles('OrganizationAdmin'),
    createDepartment
);

// Logged-in users can view departments
router.get('/', protect, getDepartments);

export default router;