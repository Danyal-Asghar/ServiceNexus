import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProviderProfile } from '../api/providers';
import { getProviderReviews } from '../api/reviews';
import { createBooking } from '../api/bookings';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import { MapPin, Clock, BadgeCheck, Calendar, CreditCard, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProviderProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [booking, setBooking] = useState({ scheduledDate: '', scheduledTime: '09:00', estimatedHours: 2, address: '', notes: '', paymentMethod: 'cod' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, rRes] = await Promise.all([getProviderProfile(id), getProviderReviews(id)]);
        setProvider(pRes.data.provider);
        setReviews(rRes.data.reviews || []);
      } catch { toast.error('Provider not found'); navigate('/providers'); }
      finally { setLoading(false); }
    };
    load();
  }, [id, navigate]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!booking.scheduledDate || !booking.address) { toast.error('Please fill required fields'); return; }
    setSubmitting(true);
    try {
      const { data } = await createBooking({ provider: id, ...booking });
      toast.success('Booking created!');
      navigate(`/bookings/${data.booking._id}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Booking failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="page"><div className="loading-center"><div className="spinner" /></div></div>;
  if (!provider) return null;

  const city = provider.city?.charAt(0).toUpperCase() + provider.city?.slice(1);
  const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const dayLabels = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };

  return (
    <div className="page">
      <div className="container">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back
        </button>

        <div className="provider-profile-grid">
          {/* Left Column */}
          <div className="provider-detail-main">
            <div className="card provider-detail-card">
              <div className="provider-detail-header">
                <div className="avatar avatar-xl">
                  {provider.avatar ? <img src={provider.avatar} alt={provider.name} /> : provider.name?.charAt(0)}
                </div>
                <div className="provider-detail-info">
                  <div className="provider-name-row">
                    <h1>{provider.name}</h1>
                    {provider.isVerified && <span className="badge badge-verified"><BadgeCheck size={14} /> Verified</span>}
                  </div>
                  <p className="provider-detail-category">{provider.serviceCategory?.icon} {provider.serviceCategory?.name}</p>
                  <div className="provider-detail-stats">
                    <StarRating rating={Math.round(provider.averageRating || 0)} size={18} />
                    <span>{(provider.averageRating || 0).toFixed(1)} ({provider.totalReviews} reviews)</span>
                    <span className="stat-sep">•</span>
                    <span><MapPin size={14} /> {city}</span>
                    <span className="stat-sep">•</span>
                    <span><Clock size={14} /> {provider.yearsOfExperience}yr exp</span>
                  </div>
                </div>
              </div>

              {provider.bio && (
                <div className="provider-bio">
                  <h3>About</h3>
                  <p>{provider.bio}</p>
                </div>
              )}

              {/* Availability */}
              <div className="provider-availability">
                <h3>Availability</h3>
                <div className="availability-grid">
                  {days.map((day) => {
                    const slot = provider.availability?.find((a) => a.day === day);
                    return (
                      <div key={day} className={`avail-slot ${slot?.isAvailable ? 'available' : 'unavailable'}`}>
                        <span className="avail-day">{dayLabels[day]}</span>
                        <span className="avail-time">{slot?.isAvailable ? `${slot.startTime}-${slot.endTime}` : 'Off'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="card" style={{ marginTop: 24 }}>
              <h3 style={{ marginBottom: 16 }}>Reviews ({reviews.length})</h3>
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
              ) : (
                <div className="reviews-list">
                  {reviews.map((r) => (
                    <div key={r._id} className="review-item">
                      <div className="review-header">
                        <div className="avatar avatar-sm">{r.reviewer?.name?.charAt(0) || 'U'}</div>
                        <div>
                          <p className="review-author">{r.reviewer?.name || 'User'}</p>
                          <StarRating rating={r.rating} size={14} />
                        </div>
                        <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                      {r.comment && <p className="review-comment">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column — Booking */}
          <div className="provider-detail-sidebar">
            <div className="card booking-sidebar-card">
              <div className="booking-price">
                <span className="price-amount">Rs. {(provider.hourlyRate || 0).toLocaleString()}</span>
                <span className="price-unit">/ hour</span>
              </div>

              {!showBooking ? (
                <button className="btn btn-primary btn-lg btn-full" onClick={() => user?.role === 'homeowner' ? setShowBooking(true) : !user ? navigate('/login') : toast.error('Only homeowners can book')}>
                  <Calendar size={18} /> Book Now
                </button>
              ) : (
                <form onSubmit={handleBook} className="booking-form">
                  <div className="form-group">
                    <label>Date *</label>
                    <input type="date" className="form-input" value={booking.scheduledDate} onChange={(e) => setBooking({ ...booking, scheduledDate: e.target.value })} min={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div className="form-group">
                    <label>Time</label>
                    <input type="time" className="form-input" value={booking.scheduledTime} onChange={(e) => setBooking({ ...booking, scheduledTime: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Hours</label>
                    <input type="number" className="form-input" min={1} max={12} value={booking.estimatedHours} onChange={(e) => setBooking({ ...booking, estimatedHours: Number(e.target.value) })} />
                  </div>
                  <div className="form-group">
                    <label>Address *</label>
                    <input type="text" className="form-input" placeholder="Your address" value={booking.address} onChange={(e) => setBooking({ ...booking, address: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Payment</label>
                    <select className="form-select" value={booking.paymentMethod} onChange={(e) => setBooking({ ...booking, paymentMethod: e.target.value })}>
                      <option value="cod">Cash on Delivery</option>
                      <option value="jazzcash">JazzCash</option>
                      <option value="easypaisa">Easypaisa</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Notes</label>
                    <textarea className="form-textarea" rows={2} value={booking.notes} onChange={(e) => setBooking({ ...booking, notes: e.target.value })} placeholder="Special instructions..." />
                  </div>
                  <div className="booking-total">
                    <CreditCard size={16} />
                    <span>Total: Rs. {((provider.hourlyRate || 0) * booking.estimatedHours).toLocaleString()}</span>
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
                    {submitting ? 'Booking...' : 'Confirm Booking'}
                  </button>
                  <button type="button" className="btn btn-secondary btn-full" onClick={() => setShowBooking(false)} style={{ marginTop: 8 }}>Cancel</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
