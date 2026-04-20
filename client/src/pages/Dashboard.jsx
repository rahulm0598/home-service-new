import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

const Dashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState('');
  const { token, user } = useAuth();

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    Promise.all([
      axios.get('/api/bookings', { headers: { 'x-auth-token': token } }),
      axios.get('/api/auth/me', { headers: { 'x-auth-token': token } })
    ]).then(([bRes, uRes]) => {
      setBookings(bRes.data);
      const avail = uRes.data.providerDetails?.availability;
      if (avail && avail.length) {
        setAvailability(avail);
      } else {
        setAvailability(DAYS.map(day => ({ day, slot1: false, slot2: false })));
      }
    }).catch(console.error).finally(() => setLoading(false));
  }, [token]);

  const toggleSlot = (dayIndex, slot) => {
    setAvailability(prev => prev.map((a, i) => i === dayIndex ? { ...a, [slot]: !a[slot] } : a));
  };

  const saveAvailability = async () => {
    try {
      await axios.put('/api/bookings/availability/update', { availability }, { headers: { 'x-auth-token': token } });
      setSaved('✅ Availability updated successfully!');
      setTimeout(() => setSaved(''), 3000);
    } catch (err) {
      setSaved('❌ Failed to save: ' + (err.response?.data?.error || err.message));
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await axios.put(`/api/bookings/${id}`, { status }, { headers: { 'x-auth-token': token } });
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: res.data.status } : b));
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.error || err.message));
    }
  };

  if (!user || user.role !== 'provider') {
    return (
      <div className="auth-page container animate-up">
        <div className="empty-state glass"><p>This page is for service providers only.</p><Link to="/" className="btn btn-primary">Go Home</Link></div>
      </div>
    );
  }

  if (loading) return <div className="auth-page container"><p>Loading dashboard...</p></div>;

  const pending = bookings.filter(b => b.status === 'pending').length;
  const active = bookings.filter(b => b.status === 'accepted').length;
  const rejected = bookings.filter(b => b.status === 'rejected').length;
  const completed = bookings.filter(b => b.status === 'completed').length;

  return (
    <div className="container animate-up" style={{ paddingBottom: '4rem' }}>
      <h1 className="section-title">Provider Dashboard</h1>
      <p className="auth-subtitle" style={{ textAlign: 'center' }}>Welcome, {user.username}!</p>

      {/* Approval Status */}
      {!user.providerDetails?.approved && (
        <div className="error-msg glass" style={{ marginBottom: '2rem', background: 'rgba(239, 68, 68, 0.1)', color: '#b91c1c', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🎫 Membership Pending Approval</h2>
          <p>Your profile is currently under review by our administration team. You will be visible to customers and able to manage availability once approved.</p>
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card glass"><span className="stat-num">{pending}</span><span>Pending</span></div>
        <div className="stat-card glass"><span className="stat-num">{active}</span><span>Active</span></div>
        <div className="stat-card glass"><span className="stat-num">{rejected}</span><span>Rejected</span></div>
        <div className="stat-card glass"><span className="stat-num">{completed}</span><span>Completed</span></div>
      </div>

      {/* Availability */}
      <div className="availability-section glass" style={!user.providerDetails?.approved ? { opacity: 0.5, pointerEvents: 'none' } : {}}>
        <h2>Update Your Availability</h2>
        <p style={{ color: '#64748b', marginBottom: '1rem' }}>Update your weekly slots every Sunday</p>
        <table className="slot-table">
          <thead>
            <tr><th>Day</th><th>Slot 1 (9AM–12PM)</th><th>Slot 2 (12PM–3PM)</th></tr>
          </thead>
          <tbody>
            {availability.map((a, i) => (
              <tr key={a.day}>
                <td>{a.day}</td>
                <td><input type="checkbox" checked={a.slot1} onChange={() => toggleSlot(i, 'slot1')} /></td>
                <td><input type="checkbox" checked={a.slot2} onChange={() => toggleSlot(i, 'slot2')} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '1rem 0' }}>✓ I agree that I will be available for the above mentioned time slots.</p>
        {saved && <div className="success-msg">{saved}</div>}
        <button 
          className="btn btn-primary" 
          onClick={saveAvailability}
          disabled={!user.providerDetails?.approved}
        >
          {user.providerDetails?.approved ? 'Update Availability' : 'Awaiting Approval...'}
        </button>
      </div>

      {/* Orders */}
      <h2 style={{ marginTop: '3rem', marginBottom: '1rem' }}>Orders</h2>
      {bookings.length > 0 ? (
        <div className="orders-table-wrap glass">
          <table className="orders-table">
            <thead>
              <tr><th>Customer</th><th>Phone</th><th>Service</th><th>Date & Slot</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b._id}>
                  <td>{b.customer?.username || 'N/A'}</td>
                  <td>{b.customer?.phone || 'N/A'}</td>
                  <td>{b.service?.name || 'N/A'}</td>
                  <td>{new Date(b.date).toLocaleDateString()} <br/><small>{b.slotLabel}</small></td>
                  <td><span className={`status-badge ${b.status}`}>{b.status}</span></td>
                  <td>
                    {b.status === 'pending' && (
                      <>
                        <button className="btn btn-primary btn-xs" onClick={() => updateStatus(b._id, 'accepted')}>Accept</button>
                        <button className="btn btn-danger btn-xs" onClick={() => updateStatus(b._id, 'rejected')}>Reject</button>
                      </>
                    )}
                    {b.status === 'accepted' && (
                      <button className="btn btn-primary btn-xs" onClick={() => updateStatus(b._id, 'completed')}>Complete</button>
                    )}
                    {(b.status === 'completed' || b.status === 'rejected') && <span>—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state glass"><p>No bookings received yet.</p></div>
      )}
    </div>
  );
};

export default Dashboard;
