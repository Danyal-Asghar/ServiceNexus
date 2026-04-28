import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, CreditCard } from 'lucide-react';

export default function BookingCard({ booking }) {
  const isProvider = !!booking.homeowner?.name;
  const otherParty = isProvider ? booking.homeowner : booking.provider;
  const category = booking.serviceCategory?.name || 'Service';
  const icon = booking.serviceCategory?.icon || '🔧';

  const statusLabel = (booking.status || 'pending').replace('_', ' ');
  const date = booking.scheduledDate
    ? new Date(booking.scheduledDate).toLocaleDateString('en-PK', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <Link to={`/bookings/${booking._id}`} className="booking-card card" id={`booking-${booking._id}`}>
      <div className="booking-card-top">
        <div className="booking-category">
          <span className="category-icon">{icon}</span>
          <span>{category}</span>
        </div>
        <span className={`badge badge-${booking.status}`}>{statusLabel}</span>
      </div>

      <div className="booking-card-body">
        <div className="booking-party">
          <div className="avatar avatar-sm">
            {otherParty?.avatar ? (
              <img src={otherParty.avatar} alt={otherParty.name} />
            ) : (
              (otherParty?.name || 'U').charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <p className="party-name">{otherParty?.name || 'User'}</p>
            <p className="party-role">{isProvider ? 'Customer' : 'Provider'}</p>
          </div>
        </div>

        <div className="booking-details">
          <span className="detail-item">
            <Calendar size={14} /> {date}
          </span>
          <span className="detail-item">
            <Clock size={14} /> {booking.scheduledTime} · {booking.estimatedHours}hrs
          </span>
          <span className="detail-item">
            <MapPin size={14} /> {booking.address?.substring(0, 30) || 'N/A'}
          </span>
        </div>
      </div>

      <div className="booking-card-footer">
        <span className="booking-amount">
          <CreditCard size={14} />
          Rs. {(booking.totalAmount || 0).toLocaleString()}
        </span>
        <span className="btn btn-sm btn-secondary">View Details</span>
      </div>
    </Link>
  );
}
