import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    axios.get('/api/bookings', { headers: { 'x-auth-token': token } })
      .then(res => setBookings(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  const deleteBooking = async (id) => {
    if (!window.confirm('Delete this booking?')) return;
    try {
      await axios.delete(`/api/bookings/${id}`, { headers: { 'x-auth-token': token } });
      setBookings(prev => prev.filter(b => b._id !== id));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete');
    }
  };

  if (!user) {
    return (
      <div className="auth-page container animate-up">
        <div className="empty-state glass"><p>Please login to view your bookings.</p><Link to="/login" className="btn btn-primary">Login</Link></div>
      </div>
    );
  }

  if (loading) return <div className="auth-page container"><p>Loading bookings...</p></div>;

  return (
    <div className="bookings-page container animate-up">
      <h1 className="section-title">My Bookings</h1>
      <div className="bookings-list">
        {bookings.length > 0 ? bookings.map(booking => (
          <div key={booking._id} className="booking-card glass">
            <div className="booking-header">
              <div className="booking-info">
                <h3>📅 {booking.service?.name || 'Service'}</h3>
                <p className="booking-date">{new Date(booking.date).toLocaleDateString()} • {booking.slotLabel}</p>
              </div>
              <span className={`status-badge ${booking.status}`}>{booking.status}</span>
            </div>
            <div className="booking-body">
              <p><strong>Provider:</strong> {booking.provider?.username || 'N/A'}</p>
              {booking.description && <p><strong>Issue:</strong> {booking.description}</p>}
              <p><strong>Payment:</strong> {booking.paymentMethod === 'online' ? '💳 Online' : '💵 COD'} — <span className={`status-badge ${booking.paymentStatus === 'paid' ? 'accepted' : 'pending'}`}>{booking.paymentStatus}</span></p>
            </div>
            
            {booking.status === 'completed' && (
              <>
                <div className="completed-banner">✅ Service completed successfully!</div>
                <button className="btn btn-danger btn-sm" style={{marginTop:'0.8rem'}} onClick={() => deleteBooking(booking._id)}>🗑️ Clear Booking</button>
              </>
            )}
            
            {booking.status === 'rejected' && (
              <>
                <div className="rejected-banner">❌ Booking was rejected{booking.rejectionDetails ? `: ${booking.rejectionDetails}` : ''}</div>
                
                {booking.paymentMethod === 'online' && (
                  <div className="refund-notice glass">
                     <p>💳 <strong>Refund Status:</strong> Payment of ₹{booking.service?.rate} will be credited to your original payment method in **3 working days**.</p>
                     <div className="refund-progress-track">
                       <div className="refund-progress-bar"></div>
                     </div>
                     <small>Case ID: REF-{booking._id.slice(-6).toUpperCase()}</small>
                  </div>
                )}
                
                <button className="btn btn-danger btn-sm" style={{marginTop:'0.8rem'}} onClick={() => deleteBooking(booking._id)}>🗑️ Clear Booking</button>
              </>
            )}
          </div>
        )) : (
          <div className="empty-state glass"><p>You have no bookings yet.</p><Link to="/services" className="btn btn-primary">Book your first service</Link></div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
