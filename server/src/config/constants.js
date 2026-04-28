export const CITIES = {
  islamabad: { name: 'Islamabad', coordinates: [73.0479, 33.6844] },
  karachi: { name: 'Karachi', coordinates: [67.0011, 24.8607] },
};

export const ROLES = {
  HOMEOWNER: 'homeowner',
  PROVIDER: 'provider',
  ADMIN: 'admin',
};

export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PARTIAL: 'partial',
  COMPLETED: 'completed',
  REFUNDED: 'refunded',
};

export const PAYMENT_METHODS = ['stripe', 'jazzcash', 'easypaisa', 'cod'];

export const SERVICE_CATEGORIES = [
  { name: 'Plumbing', icon: '🔧', description: 'Pipe repairs, installations, and water systems' },
  { name: 'Electrical', icon: '⚡', description: 'Wiring, fixtures, and electrical repairs' },
  { name: 'Cleaning', icon: '🧹', description: 'Home and office deep cleaning services' },
  { name: 'Painting', icon: '🎨', description: 'Interior and exterior painting' },
  { name: 'AC Repair', icon: '❄️', description: 'Air conditioning installation and maintenance' },
  { name: 'Carpentry', icon: '🪚', description: 'Furniture repair, woodwork, and installations' },
  { name: 'Pest Control', icon: '🐛', description: 'Fumigation and pest removal services' },
  { name: 'Gardening', icon: '🌱', description: 'Lawn care, landscaping, and garden maintenance' },
];
