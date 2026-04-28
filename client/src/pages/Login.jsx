import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginUser } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { data } = await loginUser(form);
      login(data.user, data.accessToken, data.refreshToken);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page page">
      <div className="container">
        <div className="auth-wrapper animate-fade-in">
          <div className="auth-card card">
            <div className="auth-header">
              <div className="auth-icon-wrap">
                <LogIn size={28} />
              </div>
              <h1>Welcome Back</h1>
              <p>Sign in to your ServiceNexus account</p>
            </div>

            <form onSubmit={handleSubmit} id="login-form">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-icon-wrap">
                  <Mail size={18} className="input-icon" />
                  <input
                    type="email"
                    id="email"
                    className="form-input input-with-icon"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div className="input-icon-wrap">
                  <Lock size={18} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    className="form-input input-with-icon"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  <button
                    type="button"
                    className="input-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={loading}>
                {loading ? <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : 'Sign In'}
              </button>
            </form>

            <div className="auth-footer">
              <p>Don't have an account? <Link to="/register">Create one</Link></p>
            </div>

            <div className="auth-demo">
              <p className="demo-label">Demo Accounts:</p>
              <div className="demo-accounts">
                <button
                  className="demo-btn"
                  onClick={() => setForm({ email: 'sara@test.com', password: 'password123' })}
                >
                  🏠 Homeowner
                </button>
                <button
                  className="demo-btn"
                  onClick={() => setForm({ email: 'provider1@test.com', password: 'password123' })}
                >
                  🔧 Provider
                </button>
                <button
                  className="demo-btn"
                  onClick={() => setForm({ email: 'admin@servicenexus.pk', password: 'admin123' })}
                >
                  👑 Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
