import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import ServiceCategory from '../models/ServiceCategory.js';
import { SERVICE_CATEGORIES } from '../config/constants.js';

dotenv.config();

const ISLAMABAD_LOCATIONS = [
  { name: 'F-6 Markaz', coordinates: [73.0355, 33.7294] },
  { name: 'F-7 Markaz', coordinates: [73.0452, 33.7215] },
  { name: 'G-9 Markaz', coordinates: [73.0187, 33.6936] },
  { name: 'I-8', coordinates: [73.0665, 33.6685] },
  { name: 'Blue Area', coordinates: [73.0479, 33.7104] },
  { name: 'E-11', coordinates: [73.0012, 33.7172] },
  { name: 'G-11', coordinates: [73.0015, 33.6724] },
  { name: 'F-10', coordinates: [73.0197, 33.6973] },
  { name: 'DHA Phase 2', coordinates: [73.1579, 33.5249] },
  { name: 'Bahria Town', coordinates: [73.1355, 33.5352] },
];

const KARACHI_LOCATIONS = [
  { name: 'Clifton', coordinates: [67.0283, 24.8138] },
  { name: 'DHA Phase 5', coordinates: [67.0573, 24.7935] },
  { name: 'Gulshan-e-Iqbal', coordinates: [67.0942, 24.9218] },
  { name: 'North Nazimabad', coordinates: [67.0348, 24.9372] },
  { name: 'PECHS', coordinates: [67.0538, 24.8684] },
  { name: 'Saddar', coordinates: [67.0148, 24.8586] },
  { name: 'Korangi', coordinates: [67.1299, 24.8316] },
  { name: 'Malir', coordinates: [67.1949, 24.8891] },
];

const PROVIDER_NAMES = [
  'Ahmad Hassan', 'Muhammad Ali', 'Usman Khan', 'Bilal Ahmed', 'Imran Sheikh',
  'Tariq Mehmood', 'Rashid Malik', 'Faisal Nawaz', 'Kamran Akbar', 'Nadeem Iqbal',
  'Sohail Raza', 'Waqar Azim', 'Hamza Tariq', 'Zubair Khan', 'Asad Mahmood',
  'Shahzad Ali', 'Kashif Hussain', 'Junaid Ahmed', 'Naveed Aslam', 'Farhan Saeed',
  'Sajid Mehmood', 'Rizwan Ahmed', 'Aamir Siddiqui', 'Tahir Abbas', 'Qaiser Javed',
];

const BIOS = {
  Plumbing: 'Expert plumber with specialization in pipe repairs, water heater installation, and drainage systems. Available for emergency calls.',
  Electrical: 'Certified electrician specializing in residential wiring, circuit breaker repairs, and smart home installations.',
  Cleaning: 'Professional cleaning service offering deep cleaning, sanitization, and move-in/move-out cleaning packages.',
  Painting: 'Skilled painter offering interior and exterior painting with premium quality paints and finishes.',
  'AC Repair': 'Experienced AC technician handling installation, repair, and maintenance of all brands and types.',
  Carpentry: 'Master carpenter creating custom furniture, kitchen cabinets, and home renovation projects.',
  'Pest Control': 'Licensed pest control specialist offering fumigation, termite treatment, and rodent control.',
  Gardening: 'Professional landscaper providing lawn maintenance, garden design, and tree trimming services.',
};

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      ServiceCategory.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // Create service categories
    const categories = await ServiceCategory.insertMany(SERVICE_CATEGORIES);
    console.log(`📂 Created ${categories.length} service categories`);

    // Create admin user
    await User.create({
      name: 'Admin User',
      email: 'admin@servicenexus.pk',
      password: 'admin123',
      phone: '+92-300-0000000',
      role: 'admin',
      city: 'islamabad',
      location: { type: 'Point', coordinates: [73.0479, 33.6844] },
      isVerified: true,
    });
    console.log('👑 Created admin user');

    // Create homeowner test users
    const homeowners = await User.create([
      {
        name: 'Sara Ahmed',
        email: 'sara@test.com',
        password: 'password123',
        phone: '+92-321-1234567',
        role: 'homeowner',
        city: 'islamabad',
        location: { type: 'Point', coordinates: [73.0355, 33.7294] },
      },
      {
        name: 'Fatima Khan',
        email: 'fatima@test.com',
        password: 'password123',
        phone: '+92-333-7654321',
        role: 'homeowner',
        city: 'karachi',
        location: { type: 'Point', coordinates: [67.0283, 24.8138] },
      },
    ]);
    console.log(`🏠 Created ${homeowners.length} homeowner accounts`);

    // Create provider accounts
    const providers = [];
    let providerIndex = 0;

    for (const category of categories) {
      // 3 providers per category (split between cities)
      for (let i = 0; i < 3; i++) {
        const isIslamabad = i < 2;
        const city = isIslamabad ? 'islamabad' : 'karachi';
        const locations = isIslamabad ? ISLAMABAD_LOCATIONS : KARACHI_LOCATIONS;
        const loc = locations[providerIndex % locations.length];

        providers.push({
          name: PROVIDER_NAMES[providerIndex % PROVIDER_NAMES.length],
          email: `provider${providerIndex + 1}@test.com`,
          password: 'password123',
          phone: `+92-30${providerIndex}-${String(1000000 + providerIndex * 111111).slice(0, 7)}`,
          role: 'provider',
          city,
          location: { type: 'Point', coordinates: loc.coordinates },
          serviceCategory: category._id,
          bio: BIOS[category.name] || 'Professional service provider with years of experience.',
          hourlyRate: 500 + Math.floor(Math.random() * 2000),
          yearsOfExperience: 1 + Math.floor(Math.random() * 15),
          averageRating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
          totalReviews: Math.floor(Math.random() * 50) + 5,
          isVerified: Math.random() > 0.3,
          availability: [
            { day: 'mon', startTime: '09:00', endTime: '18:00', isAvailable: true },
            { day: 'tue', startTime: '09:00', endTime: '18:00', isAvailable: true },
            { day: 'wed', startTime: '09:00', endTime: '18:00', isAvailable: true },
            { day: 'thu', startTime: '09:00', endTime: '18:00', isAvailable: true },
            { day: 'fri', startTime: '09:00', endTime: '14:00', isAvailable: true },
            { day: 'sat', startTime: '10:00', endTime: '16:00', isAvailable: true },
            { day: 'sun', startTime: '00:00', endTime: '00:00', isAvailable: false },
          ],
        });

        providerIndex++;
      }
    }

    await User.create(providers);
    console.log(`🔧 Created ${providers.length} provider accounts`);

    console.log('\n🎉 Seed complete! Test accounts:');
    console.log('   Admin:     admin@servicenexus.pk / admin123');
    console.log('   Homeowner: sara@test.com / password123 (Islamabad)');
    console.log('   Homeowner: fatima@test.com / password123 (Karachi)');
    console.log('   Providers: provider1@test.com ... provider24@test.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();
