import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    homeowner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    serviceCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceCategory', required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    scheduledDate: { type: Date, required: true },
    scheduledTime: { type: String, required: true },
    estimatedHours: { type: Number, required: true, min: 1 },
    address: { type: String, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['pending', 'partial', 'completed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['stripe', 'jazzcash', 'easypaisa', 'cod'],
      default: 'cod',
    },
    notes: { type: String, default: '' },
    cancellationReason: { type: String, default: '' },
    isReviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

bookingSchema.index({ homeowner: 1, status: 1 });
bookingSchema.index({ provider: 1, status: 1 });
bookingSchema.index({ location: '2dsphere' });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
