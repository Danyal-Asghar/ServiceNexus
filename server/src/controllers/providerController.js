import User from '../models/User.js';
import ServiceCategory from '../models/ServiceCategory.js';

// GET /api/providers - Search providers with filters
export const searchProviders = async (req, res, next) => {
  try {
    const {
      category,
      city,
      minPrice,
      maxPrice,
      minRating,
      sortBy = 'rating',
      page = 1,
      limit = 12,
      lng,
      lat,
      maxDistance = 50, // km
    } = req.query;

    const query = { role: 'provider', isActive: true };

    // Filter by city
    if (city) query.city = city.toLowerCase();

    // Filter by category name
    if (category) {
      const cat = await ServiceCategory.findOne({ name: { $regex: new RegExp(category, 'i') } });
      if (cat) query.serviceCategory = cat._id;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.hourlyRate = {};
      if (minPrice) query.hourlyRate.$gte = Number(minPrice);
      if (maxPrice) query.hourlyRate.$lte = Number(maxPrice);
    }

    // Filter by minimum rating
    if (minRating) {
      query.averageRating = { $gte: Number(minRating) };
    }

    let providers;
    const skip = (Number(page) - 1) * Number(limit);

    // Geospatial search if coordinates provided
    if (lng && lat) {
      providers = await User.aggregate([
        {
          $geoNear: {
            near: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
            distanceField: 'distance',
            maxDistance: Number(maxDistance) * 1000, // Convert km to meters
            spherical: true,
            query: query,
          },
        },
        { $skip: skip },
        { $limit: Number(limit) },
        {
          $lookup: {
            from: 'servicecategories',
            localField: 'serviceCategory',
            foreignField: '_id',
            as: 'serviceCategory',
          },
        },
        { $unwind: { path: '$serviceCategory', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            password: 0,
            refreshToken: 0,
          },
        },
      ]);

      // Convert distance from meters to km
      providers = providers.map((p) => ({
        ...p,
        distance: p.distance ? Math.round(p.distance / 100) / 10 : null,
      }));
    } else {
      // Sort options
      let sortOptions = {};
      switch (sortBy) {
        case 'price_low':
          sortOptions = { hourlyRate: 1 };
          break;
        case 'price_high':
          sortOptions = { hourlyRate: -1 };
          break;
        case 'rating':
          sortOptions = { averageRating: -1 };
          break;
        case 'reviews':
          sortOptions = { totalReviews: -1 };
          break;
        default:
          sortOptions = { averageRating: -1 };
      }

      providers = await User.find(query)
        .populate('serviceCategory')
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit))
        .select('-password -refreshToken');
    }

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      providers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/providers/:id - Get provider profile
export const getProviderProfile = async (req, res, next) => {
  try {
    const provider = await User.findOne({
      _id: req.params.id,
      role: 'provider',
    }).populate('serviceCategory');

    if (!provider) {
      return res.status(404).json({ message: 'Provider not found' });
    }

    res.json({ success: true, provider });
  } catch (error) {
    next(error);
  }
};

// GET /api/services/categories - List all service categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await ServiceCategory.find({ isActive: true });
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
};
