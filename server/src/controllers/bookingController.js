import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { BOOKING_STATUS } from '../config/constants.js';

// POST /api/bookings - Create a booking (Homeowner only)
export const createBooking = async (req, res, next) => {
  try {
    const { provider, serviceCategory, scheduledDate, scheduledTime, estimatedHours, address, location, notes, paymentMethod } = req.body;

    // Verify provider exists
    const providerUser = await User.findOne({ _id: provider, role: 'provider' });
    if (!providerUser) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    // Calculate total amount
    const totalAmount = providerUser.hourlyRate * estimatedHours;

    const booking = await Booking.create({
      homeowner: req.user._id,
      provider,
      serviceCategory: serviceCategory || providerUser.serviceCategory,
      scheduledDate,
      scheduledTime,
      estimatedHours,
      address,
      location: location || { type: 'Point', coordinates: req.user.location.coordinates },
      totalAmount,
      paymentMethod: paymentMethod || 'cod',
      notes,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('homeowner', 'name email phone avatar')
      .populate('provider', 'name email phone avatar hourlyRate')
      .populate('serviceCategory');

    // Emit socket event for real-time notification
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${provider}`).emit('new_booking', populatedBooking);
    }

    res.status(201).json({ success: true, booking: populatedBooking });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/bookings/:id/status - Update booking status
export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, cancellationReason } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify user is part of this booking
    const isHomeowner = booking.homeowner.toString() === req.user._id.toString();
    const isProvider = booking.provider.toString() === req.user._id.toString();

    if (!isHomeowner && !isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // State machine transitions
    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['in_progress', 'cancelled'],
      in_progress: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
    };

    if (!validTransitions[booking.status]?.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition from '${booking.status}' to '${status}'`,
      });
    }

    // Role-based transition rules
    if (status === 'confirmed' && !isProvider) {
      return res.status(403).json({ message: 'Only the provider can confirm a booking' });
    }
    if (status === 'in_progress' && !isProvider) {
      return res.status(403).json({ message: 'Only the provider can start work' });
    }
    if (status === 'completed' && !isProvider) {
      return res.status(403).json({ message: 'Only the provider can mark as completed' });
    }

    booking.status = status;

    // Escrow payment logic
    if (status === 'confirmed') {
      booking.paidAmount = booking.totalAmount * 0.5; // 50% upfront
      booking.paymentStatus = 'partial';
    } else if (status === 'completed') {
      booking.paidAmount = booking.totalAmount; // Full payment
      booking.paymentStatus = 'completed';
    } else if (status === 'cancelled') {
      booking.cancellationReason = cancellationReason || '';
      if (booking.paymentStatus === 'partial') {
        booking.paymentStatus = 'refunded';
      }
    }

    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('homeowner', 'name email phone avatar')
      .populate('provider', 'name email phone avatar hourlyRate')
      .populate('serviceCategory');

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      const recipientId = isProvider ? booking.homeowner.toString() : booking.provider.toString();
      io.to(`user:${recipientId}`).emit('booking_updated', updatedBooking);
    }

    res.json({ success: true, booking: updatedBooking });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings - List bookings for current user
export const getBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (req.user.role === 'homeowner') {
      query.homeowner = req.user._id;
    } else if (req.user.role === 'provider') {
      query.provider = req.user._id;
    }

    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('homeowner', 'name email phone avatar')
      .populate('provider', 'name email phone avatar hourlyRate averageRating')
      .populate('serviceCategory')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      bookings,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/:id - Get single booking
export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('homeowner', 'name email phone avatar')
      .populate('provider', 'name email phone avatar hourlyRate averageRating bio')
      .populate('serviceCategory');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify user has access
    const isParticipant =
      (booking.homeowner?._id?.toString() === req.user._id.toString()) ||
      (booking.provider?._id?.toString() === req.user._id.toString()) ||
      req.user.role === 'admin';

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};
