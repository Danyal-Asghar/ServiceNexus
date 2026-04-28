import { useState, useEffect } from 'react';
import { getAdminStats, getAdminUsers, toggleUserStatus } from '../api/admin';
import { Users, Calendar, DollarSign, TrendingUp, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, uRes] = await Promise.all([getAdminStats(), getAdminUsers()]);
        setStats(sRes.data.stats);
        setUsers(uRes.data.users || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleToggle = async (userId) => {
    try {
      const { data } = await toggleUserStatus(userId);
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, isActive: data.user?.isActive ?? !u.isActive } : u));
      toast.success('User status updated');
    } catch (err) { toast.error('Failed to update user'); }
  };

  if (loading) return <div className="page"><div className="loading-center"><div className="spinner" /></div></div>;

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: <Users size={24} />, color: '#3b82f6' },
    { label: 'Providers', value: stats?.totalProviders || 0, icon: <TrendingUp size={24} />, color: '#10b981' },
    { label: 'Bookings', value: stats?.totalBookings || 0, icon: <Calendar size={24} />, color: '#f59e0b' },
    { label: 'Revenue', value: `Rs. ${(stats?.totalRevenue || 0).toLocaleString()}`, icon: <DollarSign size={24} />, color: '#8b5cf6' },
  ];

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>Manage platform users and monitor activity</p>
        </div>

        {/* Stats */}
        <div className="grid-4" style={{ marginBottom: 32 }}>
          {statCards.map((s) => (
            <div key={s.label} className="card stat-card">
              <div className="stat-card-icon" style={{ background: `${s.color}20`, color: s.color }}>{s.icon}</div>
              <div className="stat-card-info">
                <span className="stat-card-value">{s.value}</span>
                <span className="stat-card-label">{s.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Users Table */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Users ({users.length})</h3>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar avatar-sm">{u.name?.charAt(0)}</div>
                        {u.name}
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td><span className="badge" style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{u.role}</span></td>
                    <td style={{ textTransform: 'capitalize' }}>{u.city}</td>
                    <td><span className={`badge ${u.isActive ? 'badge-completed' : 'badge-cancelled'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleToggle(u._id)} title={u.isActive ? 'Deactivate' : 'Activate'}>
                        {u.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
