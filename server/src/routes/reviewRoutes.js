import express from 'express';
import { createReview, getProviderReviews } from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('homeowner'), createReview);
router.get('/provider/:providerId', getProviderReviews);

export default router;
