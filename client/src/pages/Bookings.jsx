import { useState, useEffect } from 'react';
import { getBookings } from '../api/bookings';
import { useAuth } from '../context/AuthContext';
import BookingCard from '../components/BookingCard';
import { Calendar } from 'lucide-react';

export default function Bookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('');

  const tabs = [
    { value: '', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        if (activeTab) params.status = activeTab;
        const { data } = await getBookings(params);
        setBookings(data.bookings || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [activeTab]);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>My Bookings</h1>
          <p>{user?.role === 'provider' ? 'Manage your service requests' : 'Track your service bookings'}</p>
        </div>

        <div className="tabs">
          {tabs.map((tab) => (
            <button key={tab.value} className={`tab ${activeTab === tab.value ? 'active' : ''}`} onClick={() => setActiveTab(tab.value)}>
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : bookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Calendar size={48} /></div>
            <h3>No bookings found</h3>
            <p>{activeTab ? `No ${activeTab.replace('_', ' ')} bookings.` : 'You haven\'t made any bookings yet.'}</p>
          </div>
        ) : (
          <div className="grid-2">
            {bookings.map((b) => <BookingCard key={b._id} booking={b} />)}
          </div>
        )}
      </div>
    </div>
  );
}
