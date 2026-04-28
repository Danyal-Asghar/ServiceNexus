import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Home, Search, Calendar, User, Shield, LogOut, Menu, X, Wrench,
} from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: '/', label: 'Home', icon: <Home size={18} /> },
    { path: '/providers', label: 'Find Services', icon: <Search size={18} /> },
  ];

  if (user) {
    navLinks.push({ path: '/bookings', label: 'My Bookings', icon: <Calendar size={18} /> });
    navLinks.push({ path: '/profile', label: 'Profile', icon: <User size={18} /> });
    if (user.role === 'admin') {
      navLinks.push({ path: '/admin', label: 'Admin', icon: <Shield size={18} /> });
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand" onClick={() => setMobileOpen(false)}>
          <div className="brand-icon">
            <Wrench size={20} />
          </div>
          <span className="brand-text">Service<span className="brand-accent">Nexus</span></span>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}

          <div className="nav-divider" />

          {user ? (
            <div className="nav-user">
              <div className="nav-user-info">
                <div className="avatar avatar-sm">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    user.name?.charAt(0).toUpperCase()
                  )}
                </div>
                <span className="nav-user-name">{user.name}</span>
              </div>
              <button className="btn btn-sm btn-danger" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="btn btn-sm btn-secondary" onClick={() => setMobileOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary" onClick={() => setMobileOpen(false)}>
                Sign Up
              </Link>
            </div>
          )}
        </div>

        <button
          className="navbar-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>
  );
}
