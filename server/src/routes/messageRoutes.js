import express from 'express';
import { getMessages, sendMessage } from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/:bookingId', getMessages);
router.post('/:bookingId', sendMessage);

export default router;
