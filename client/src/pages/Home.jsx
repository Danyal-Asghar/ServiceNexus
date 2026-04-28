import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, searchProviders } from '../api/providers';
import ProviderCard from '../components/ProviderCard';
import { Search, ArrowRight, MapPin, Star, Shield, Zap } from 'lucide-react';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featuredProviders, setFeaturedProviders] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, provRes] = await Promise.all([
          getCategories(),
          searchProviders({ sortBy: 'rating', limit: 4 }),
        ]);
        setCategories(catRes.data.categories || []);
        setFeaturedProviders(provRes.data.providers || []);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/providers?category=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero" id="hero-section">
        <div className="hero-bg">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
        </div>
        <div className="container hero-content">
          <div className="hero-badge">
            <Zap size={14} />
            <span>Islamabad &amp; Karachi's #1 Service Platform</span>
          </div>
          <h1 className="hero-title">
            Find Trusted <span className="gradient-text">Home Services</span> Near You
          </h1>
          <p className="hero-subtitle">
            Connect with verified professionals for plumbing, electrical, cleaning, and more. 
            Book instantly, pay securely, and get the job done right.
          </p>

          <form className="hero-search" onSubmit={handleSearch} id="hero-search">
            <div className="search-input-wrap">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="What service do you need? (e.g. Plumbing, Electrical...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">
              Search <ArrowRight size={18} />
            </button>
          </form>

          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-value">500+</span>
              <span className="stat-label">Verified Pros</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-value">10K+</span>
              <span className="stat-label">Jobs Completed</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-value">4.8★</span>
              <span className="stat-label">Avg Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="grid-3">
            <div className="feature-card card">
              <div className="feature-icon-wrap">
                <Search size={24} />
              </div>
              <h4>Easy Search</h4>
              <p>Find the right professional by category, location, rating, or price range.</p>
            </div>
            <div className="feature-card card">
              <div className="feature-icon-wrap">
                <Shield size={24} />
              </div>
              <h4>Verified Pros</h4>
              <p>Every service provider is vetted and verified for your peace of mind.</p>
            </div>
            <div className="feature-card card">
              <div className="feature-icon-wrap">
                <Star size={24} />
              </div>
              <h4>Honest Reviews</h4>
              <p>Real ratings and reviews from homeowners who have used the service.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section" id="categories">
        <div className="container">
          <div className="section-header">
            <h2>Browse Services</h2>
            <p>Choose from our wide range of professional home services</p>
          </div>
          <div className="grid-4">
            {categories.map((cat) => (
              <Link
                to={`/providers?category=${encodeURIComponent(cat.name)}`}
                key={cat._id}
                className="category-card card"
                id={`category-${cat._id}`}
              >
                <span className="category-card-icon">{cat.icon}</span>
                <h4>{cat.name}</h4>
                <p>{cat.description}</p>
                <span className="category-link">
                  Browse <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Providers */}
      {featuredProviders.length > 0 && (
        <section className="featured-section" id="featured">
          <div className="container">
            <div className="section-header">
              <h2>Top Rated Professionals</h2>
              <p>Highly rated service providers in your area</p>
            </div>
            <div className="grid-4">
              {featuredProviders.map((p) => (
                <ProviderCard key={p._id} provider={p} />
              ))}
            </div>
            <div className="section-cta">
              <Link to="/providers" className="btn btn-outline btn-lg">
                View All Providers <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="cta-section" id="cta">
        <div className="container">
          <div className="cta-card card-glass">
            <div className="cta-content">
              <h2>Ready to Get Started?</h2>
              <p>Join thousands of homeowners finding reliable services every day.</p>
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Create Free Account
                </Link>
                <Link to="/providers" className="btn btn-secondary btn-lg">
                  <MapPin size={18} /> Browse Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
