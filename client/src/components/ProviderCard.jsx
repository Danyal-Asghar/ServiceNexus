import { Link } from 'react-router-dom';
import { MapPin, Clock, BadgeCheck } from 'lucide-react';
import StarRating from './StarRating';

export default function ProviderCard({ provider }) {
  const name = provider.name || 'Provider';
  const category = provider.serviceCategory?.name || 'General';
  const icon = provider.serviceCategory?.icon || '🔧';
  const city = provider.city ? provider.city.charAt(0).toUpperCase() + provider.city.slice(1) : '';

  return (
    <Link to={`/providers/${provider._id}`} className="provider-card card" id={`provider-${provider._id}`}>
      <div className="provider-card-header">
        <div className="avatar avatar-lg">
          {provider.avatar ? (
            <img src={provider.avatar} alt={name} />
          ) : (
            name.charAt(0).toUpperCase()
          )}
        </div>
        {provider.isVerified && (
          <span className="badge badge-verified">
            <BadgeCheck size={14} /> Verified
          </span>
        )}
      </div>

      <div className="provider-card-body">
        <h3 className="provider-name">{name}</h3>
        <p className="provider-category">
          <span className="category-icon">{icon}</span> {category}
        </p>

        <div className="provider-meta">
          <div className="provider-rating">
            <StarRating rating={Math.round(provider.averageRating || 0)} size={14} />
            <span className="rating-text">
              {(provider.averageRating || 0).toFixed(1)} ({provider.totalReviews || 0})
            </span>
          </div>

          <div className="provider-info-row">
            <span className="info-item">
              <MapPin size={14} /> {city}
            </span>
            <span className="info-item">
              <Clock size={14} /> {provider.yearsOfExperience || 0}yr exp
            </span>
          </div>
        </div>
      </div>

      <div className="provider-card-footer">
        <span className="provider-rate">
          Rs. {(provider.hourlyRate || 0).toLocaleString()}<small>/hr</small>
        </span>
        <span className="btn btn-sm btn-outline">View Profile</span>
      </div>
    </Link>
  );
}
