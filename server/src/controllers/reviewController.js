import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

// POST /api/reviews - Create a review (Homeowner, after booking completed)
export const createReview = async (req, res, next) => {
  try {
    const { booking: bookingId, rating, comment } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.homeowner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the homeowner can review this booking' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed bookings' });
    }

    if (booking.isReviewed) {
      return res.status(400).json({ message: 'This booking has already been reviewed' });
    }

    const review = await Review.create({
      booking: bookingId,
      reviewer: req.user._id,
      provider: booking.provider,
      rating,
      comment,
    });

    // Mark booking as reviewed
    booking.isReviewed = true;
    await booking.save();

    // Recalculate provider's average rating
    const stats = await Review.aggregate([
      { $match: { provider: booking.provider } },
      {
        $group: {
          _id: '$provider',
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await User.findByIdAndUpdate(booking.provider, {
        averageRating: Math.round(stats[0].averageRating * 10) / 10,
        totalReviews: stats[0].totalReviews,
      });
    }

    const populatedReview = await Review.findById(review._id)
      .populate('reviewer', 'name avatar')
      .populate('provider', 'name avatar');

    res.status(201).json({ success: true, review: populatedReview });
  } catch (error) {
    next(error);
  }
};

// GET /api/reviews/provider/:providerId - Get reviews for a provider
export const getProviderReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const reviews = await Review.find({ provider: req.params.providerId })
      .populate('reviewer', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await Review.countDocuments({ provider: req.params.providerId });

    res.json({
      success: true,
      reviews,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
};
