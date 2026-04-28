import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/auth';
import { getCategories } from '../api/providers';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('homeowner');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: 'islamabad',
    serviceCategory: '',
    bio: '',
    hourlyRate: 500,
  });

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.city) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (role === 'provider' && !form.serviceCategory) {
      toast.error('Please select a service category');
      return;
    }

    setLoading(true);
    try {
      const payload = { ...form, role };
      if (role === 'homeowner') {
        delete payload.serviceCategory;
        delete payload.bio;
        delete payload.hourlyRate;
      }
      const { data } = await registerUser(payload);
      login(data.user, data.accessToken, data.refreshToken);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page page">
      <div className="container">
        <div className="auth-wrapper animate-fade-in">
          <div className="auth-card card" style={{ maxWidth: 520 }}>
            <div className="auth-header">
              <div className="auth-icon-wrap">
                <UserPlus size={28} />
              </div>
              <h1>Create Account</h1>
              <p>Join ServiceNexus today</p>
            </div>

            {/* Role Toggle */}
            <div className="tabs" style={{ marginBottom: 24 }}>
              <button
                className={`tab ${role === 'homeowner' ? 'active' : ''}`}
                onClick={() => setRole('homeowner')}
                type="button"
              >
                🏠 Homeowner
              </button>
              <button
                className={`tab ${role === 'provider' ? 'active' : ''}`}
                onClick={() => setRole('provider')}
                type="button"
              >
                🔧 Service Provider
              </button>
            </div>

            <form onSubmit={handleSubmit} id="register-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="reg-name">Full Name *</label>
                  <div className="input-icon-wrap">
                    <User size={18} className="input-icon" />
                    <input
                      type="text"
                      id="reg-name"
                      className="form-input input-with-icon"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="reg-phone">Phone</label>
                  <div className="input-icon-wrap">
                    <Phone size={18} className="input-icon" />
                    <input
                      type="text"
                      id="reg-phone"
                      className="form-input input-with-icon"
                      placeholder="+92-xxx-xxxxxxx"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-email">Email Address *</label>
                <div className="input-icon-wrap">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    id="reg-email"
                    className="form-input input-with-icon"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-password">Password *</label>
                <div className="input-icon-wrap">
                  <Lock size={18} className="input-icon" />
                  <input
                    type="password"
                    id="reg-password"
                    className="form-input input-with-icon"
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-city">City *</label>
                <div className="input-icon-wrap">
                  <MapPin size={18} className="input-icon" />
                  <select
                    id="reg-city"
                    className="form-select input-with-icon"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                  >
                    <option value="islamabad">Islamabad</option>
                    <option value="karachi">Karachi</option>
                  </select>
                </div>
              </div>

              {role === 'provider' && (
                <>
                  <div className="form-group">
                    <label htmlFor="reg-category">Service Category *</label>
                    <select
                      id="reg-category"
                      className="form-select"
                      value={form.serviceCategory}
                      onChange={(e) => updateField('serviceCategory', e.target.value)}
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.icon} {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="reg-rate">Hourly Rate (Rs.)</label>
                    <input
                      type="number"
                      id="reg-rate"
                      className="form-input"
                      min={100}
                      value={form.hourlyRate}
                      onChange={(e) => updateField('hourlyRate', Number(e.target.value))}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="reg-bio">Bio</label>
                    <textarea
                      id="reg-bio"
                      className="form-textarea"
                      placeholder="Tell customers about your experience..."
                      value={form.bio}
                      onChange={(e) => updateField('bio', e.target.value)}
                    />
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
                {loading ? (
                  <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                ) : (
                  `Create ${role === 'provider' ? 'Provider' : 'Homeowner'} Account`
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>Already have an account? <Link to="/login">Sign in</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
