import express from 'express';
import { createBooking, updateBookingStatus, getBookings, getBooking } from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('homeowner'), createBooking);
router.get('/', getBookings);
router.get('/:id', getBooking);
router.patch('/:id/status', updateBookingStatus);

export default router;
