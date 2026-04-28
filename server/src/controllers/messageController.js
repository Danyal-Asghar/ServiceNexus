import Message from '../models/Message.js';
import Booking from '../models/Booking.js';

// GET /api/messages/:bookingId - Get conversation messages
export const getMessages = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify participant
    const isParticipant =
      booking.homeowner.toString() === req.user._id.toString() ||
      booking.provider.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to view these messages' });
    }

    const { page = 1, limit = 50 } = req.query;

    const messages = await Message.find({ booking: req.params.bookingId })
      .populate('sender', 'name avatar role')
      .sort({ createdAt: 1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    // Mark messages as read
    await Message.updateMany(
      {
        booking: req.params.bookingId,
        sender: { $ne: req.user._id },
        readBy: { $nin: [req.user._id] },
      },
      { $addToSet: { readBy: req.user._id } }
    );

    const total = await Message.countDocuments({ booking: req.params.bookingId });

    res.json({
      success: true,
      messages,
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/messages/:bookingId - Send a message
export const sendMessage = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const isParticipant =
      booking.homeowner.toString() === req.user._id.toString() ||
      booking.provider.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const message = await Message.create({
      booking: req.params.bookingId,
      sender: req.user._id,
      content: req.body.content,
      type: req.body.type || 'text',
      readBy: [req.user._id],
    });

    const populatedMessage = await Message.findById(message._id).populate('sender', 'name avatar role');

    // Emit via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`booking:${req.params.bookingId}`).emit('new_message', populatedMessage);
    }

    res.status(201).json({ success: true, message: populatedMessage });
  } catch (error) {
    next(error);
  }
};
