import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBooking, updateBookingStatus } from '../api/bookings';
import { createReview } from '../api/reviews';
import { useAuth } from '../context/AuthContext';
import ChatBox from '../components/ChatBox';
import StarRating from '../components/StarRating';
import { ArrowLeft, Calendar, Clock, MapPin, CreditCard, CheckCircle, XCircle, Play } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [showReview, setShowReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const { data } = await getBooking(id);
      setBooking(data.booking);
    } catch { toast.error('Booking not found'); navigate('/bookings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleStatus = async (status, reason = '') => {
    setSubmitting(true);
    try {
      const { data } = await updateBookingStatus(id, { status, cancellationReason: reason });
      setBooking(data.booking);
      toast.success(`Booking ${status.replace('_', ' ')}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createReview({ booking: id, provider: booking.provider._id, ...reviewForm });
      toast.success('Review submitted!');
      setShowReview(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="page"><div className="loading-center"><div className="spinner" /></div></div>;
  if (!booking) return null;

  const isHomeowner = booking.homeowner?._id === user?._id;
  const isProvider = booking.provider?._id === user?._id;
  const other = isProvider ? booking.homeowner : booking.provider;
  const statusLabel = (booking.status || '').replace('_', ' ');
  const date = booking.scheduledDate ? new Date(booking.scheduledDate).toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';

  const statusSteps = ['pending', 'confirmed', 'in_progress', 'completed'];
  const currentStep = statusSteps.indexOf(booking.status);
  const isCancelled = booking.status === 'cancelled';

  return (
    <div className="page">
      <div className="container">
        <button className="btn btn-sm btn-secondary" onClick={() => navigate('/bookings')} style={{ marginBottom: 24 }}>
          <ArrowLeft size={16} /> Back to Bookings
        </button>

        <div className="booking-detail-grid">
          <div className="booking-detail-main">
            {/* Status Timeline */}
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="booking-detail-top">
                <h2>{booking.serviceCategory?.icon} {booking.serviceCategory?.name}</h2>
                <span className={`badge badge-${booking.status}`}>{statusLabel}</span>
              </div>

              {!isCancelled && (
                <div className="status-timeline">
                  {statusSteps.map((step, i) => (
                    <div key={step} className={`timeline-step ${i <= currentStep ? 'active' : ''} ${i === currentStep ? 'current' : ''}`}>
                      <div className="timeline-dot" />
                      <span className="timeline-label">{step.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              )}

              {isCancelled && booking.cancellationReason && (
                <div className="cancel-reason">
                  <p><strong>Cancellation reason:</strong> {booking.cancellationReason}</p>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16 }}>Booking Details</h3>
              <div className="detail-grid">
                <div className="detail-item"><Calendar size={16} /><div><span className="detail-label">Date</span><span className="detail-value">{date}</span></div></div>
                <div className="detail-item"><Clock size={16} /><div><span className="detail-label">Time</span><span className="detail-value">{booking.scheduledTime} · {booking.estimatedHours} hours</span></div></div>
                <div className="detail-item"><MapPin size={16} /><div><span className="detail-label">Address</span><span className="detail-value">{booking.address}</span></div></div>
                <div className="detail-item"><CreditCard size={16} /><div><span className="detail-label">Total</span><span className="detail-value">Rs. {(booking.totalAmount || 0).toLocaleString()} · {booking.paymentMethod?.toUpperCase()}</span></div></div>
              </div>
              {booking.notes && <div style={{ marginTop: 16 }}><p className="detail-label">Notes</p><p style={{ color: 'var(--text-secondary)' }}>{booking.notes}</p></div>}
            </div>

            {/* Other party */}
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 style={{ marginBottom: 16 }}>{isProvider ? 'Customer' : 'Provider'}</h3>
              <div className="party-info">
                <div className="avatar">{other?.name?.charAt(0) || 'U'}</div>
                <div>
                  <p style={{ fontWeight: 600 }}>{other?.name}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{other?.email} · {other?.phone || 'No phone'}</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="card booking-actions">
              <h3 style={{ marginBottom: 16 }}>Actions</h3>
              <div className="action-buttons">
                {isProvider && booking.status === 'pending' && (
                  <button className="btn btn-primary" onClick={() => handleStatus('confirmed')} disabled={submitting}><CheckCircle size={16} /> Confirm</button>
                )}
                {isProvider && booking.status === 'confirmed' && (
                  <button className="btn btn-primary" onClick={() => handleStatus('in_progress')} disabled={submitting}><Play size={16} /> Start Work</button>
                )}
                {isProvider && booking.status === 'in_progress' && (
                  <button className="btn btn-primary" onClick={() => handleStatus('completed')} disabled={submitting}><CheckCircle size={16} /> Mark Complete</button>
                )}
                {['pending', 'confirmed', 'in_progress'].includes(booking.status) && (
                  <button className="btn btn-danger" onClick={() => { const r = prompt('Reason for cancellation?'); if (r !== null) handleStatus('cancelled', r); }} disabled={submitting}><XCircle size={16} /> Cancel</button>
                )}
                {isHomeowner && booking.status === 'completed' && !booking.isReviewed && !showReview && (
                  <button className="btn btn-outline" onClick={() => setShowReview(true)}>⭐ Leave Review</button>
                )}
              </div>

              {showReview && (
                <form onSubmit={handleReview} className="review-form" style={{ marginTop: 20 }}>
                  <div className="form-group">
                    <label>Rating</label>
                    <StarRating rating={reviewForm.rating} onRate={(r) => setReviewForm({ ...reviewForm, rating: r })} interactive size={24} />
                  </div>
                  <div className="form-group">
                    <label>Comment</label>
                    <textarea className="form-textarea" value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="How was the service?" />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>Submit Review</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowReview(false)}>Cancel</button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Chat Sidebar */}
          <div className="booking-detail-sidebar">
            <ChatBox bookingId={id} />
          </div>
        </div>
      </div>
    </div>
  );
}
