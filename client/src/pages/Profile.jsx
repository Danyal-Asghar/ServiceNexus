import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api/auth';
import { User, Phone, MapPin, FileText, DollarSign, Clock, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    hourlyRate: user?.hourlyRate || 500,
    yearsOfExperience: user?.yearsOfExperience || 0,
  });

  const update = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { name: form.name, phone: form.phone };
      if (user.role === 'provider') {
        payload.bio = form.bio;
        payload.hourlyRate = form.hourlyRate;
        payload.yearsOfExperience = form.yearsOfExperience;
      }
      const { data } = await updateProfile(payload);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setLoading(false); }
  };

  if (!user) return null;
  const city = user.city?.charAt(0).toUpperCase() + user.city?.slice(1);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>My Profile</h1>
          <p>Manage your account settings</p>
        </div>

        <div className="profile-grid">
          {/* Profile Card */}
          <div className="card profile-summary-card">
            <div className="avatar avatar-xl" style={{ margin: '0 auto 16px' }}>
              {user.avatar ? <img src={user.avatar} alt={user.name} /> : user.name?.charAt(0).toUpperCase()}
            </div>
            <h3 style={{ textAlign: 'center' }}>{user.name}</h3>
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: 8 }}>{user.email}</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
              <span className="badge badge-verified" style={{ textTransform: 'capitalize' }}>{user.role}</span>
              <span className="badge" style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                <MapPin size={12} /> {city}
              </span>
            </div>
            {user.role === 'provider' && user.serviceCategory && (
              <p style={{ textAlign: 'center', marginTop: 12, color: 'var(--text-secondary)' }}>
                {user.serviceCategory.icon} {user.serviceCategory.name}
              </p>
            )}
          </div>

          {/* Edit Form */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>Edit Profile</h3>
            <form onSubmit={handleSubmit} id="profile-form">
              <div className="form-group">
                <label htmlFor="profile-name">Full Name</label>
                <div className="input-icon-wrap">
                  <User size={18} className="input-icon" />
                  <input id="profile-name" type="text" className="form-input input-with-icon" value={form.name} onChange={(e) => update('name', e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="profile-phone">Phone</label>
                <div className="input-icon-wrap">
                  <Phone size={18} className="input-icon" />
                  <input id="profile-phone" type="text" className="form-input input-with-icon" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+92-xxx-xxxxxxx" />
                </div>
              </div>

              {user.role === 'provider' && (
                <>
                  <div className="form-group">
                    <label htmlFor="profile-bio">Bio</label>
                    <div className="input-icon-wrap">
                      <FileText size={18} className="input-icon" style={{ alignSelf: 'flex-start', marginTop: 12 }} />
                      <textarea id="profile-bio" className="form-textarea input-with-icon" value={form.bio} onChange={(e) => update('bio', e.target.value)} rows={3} />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="profile-rate">Hourly Rate (Rs.)</label>
                      <div className="input-icon-wrap">
                        <DollarSign size={18} className="input-icon" />
                        <input id="profile-rate" type="number" className="form-input input-with-icon" min={100} value={form.hourlyRate} onChange={(e) => update('hourlyRate', Number(e.target.value))} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="profile-exp">Years of Experience</label>
                      <div className="input-icon-wrap">
                        <Clock size={18} className="input-icon" />
                        <input id="profile-exp" type="number" className="form-input input-with-icon" min={0} value={form.yearsOfExperience} onChange={(e) => update('yearsOfExperience', Number(e.target.value))} />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: 8 }}>
                <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
