import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';

// GET /api/admin/stats
export const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalProviders, totalBookings, totalRevenue, recentBookings] = await Promise.all([
      User.countDocuments({ role: 'homeowner' }),
      User.countDocuments({ role: 'provider' }),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { paymentStatus: { $in: ['partial', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$paidAmount' } } },
      ]),
      Booking.find()
        .populate('homeowner', 'name')
        .populate('provider', 'name')
        .populate('serviceCategory')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const bookingsByStatus = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalProviders,
        totalBookings,
        totalRevenue: totalRevenue[0]?.total || 0,
        bookingsByStatus,
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users
export const getUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .populate('serviceCategory')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/users/:id - Toggle user active status
export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};
