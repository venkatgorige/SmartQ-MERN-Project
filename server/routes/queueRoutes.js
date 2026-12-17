import express from 'express';

import {
    joinQueue,
    getQueue,
    callNextToken,
    startService,
    completeService,
    skipToken,
    recallSkippedToken,
    markNoShow
} from '../controllers/queueController.js';

import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.post(
    '/join',
    protect,
    authorizeRoles('Customer'),
    joinQueue
);

router.post(
    '/:serviceId/next',
    protect,
    authorizeRoles('Staff'),
    callNextToken
);

router.put(
    '/:tokenId/start',
    protect,
    authorizeRoles('Staff'),
    startService
);

router.put(
    '/:tokenId/complete',
    protect,
    authorizeRoles('Staff'),
    completeService
);

router.put(
    '/:tokenId/skip',
    protect,
    authorizeRoles('Staff'),
    skipToken
);

router.put(
    '/:tokenId/recall',
    protect,
    authorizeRoles('Staff'),
    recallSkippedToken
);

router.put(
    '/:tokenId/no-show',
    protect,
    authorizeRoles('Staff'),
    markNoShow
);

router.get(
    '/:serviceId',
    protect,
    authorizeRoles('Customer', 'Staff', 'OrganizationAdmin'),
    getQueue
);

export default router;