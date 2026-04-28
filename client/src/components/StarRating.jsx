import { Star } from 'lucide-react';

export default function StarRating({ rating, onRate, size = 18, interactive = false }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="star-rating" style={{ display: 'inline-flex', gap: '2px' }}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={`star-btn ${star <= rating ? 'filled' : ''}`}
          onClick={() => interactive && onRate?.(star)}
          style={{
            background: 'none',
            border: 'none',
            padding: '2px',
            cursor: interactive ? 'pointer' : 'default',
            color: star <= rating ? '#fbbf24' : 'var(--text-muted)',
            transition: 'color 150ms ease, transform 150ms ease',
          }}
          onMouseEnter={(e) => interactive && (e.target.style.transform = 'scale(1.2)')}
          onMouseLeave={(e) => interactive && (e.target.style.transform = 'scale(1)')}
          disabled={!interactive}
        >
          <Star size={size} fill={star <= rating ? '#fbbf24' : 'none'} />
        </button>
      ))}
    </div>
  );
}
