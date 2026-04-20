import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const SLOTS = { slot1: '09:00 AM – 12:00 PM', slot2: '12:00 PM – 03:00 PM' };

// Get THIS week's Mon-Sun dates
const getWeekDates = () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // midnight today
  const dow = today.getDay(); // 0=Sun, 1=Mon...6=Sat
  // Calculate Monday of THIS week
  // If today is Sunday (0), Monday was 6 days ago
  // If today is Monday (1), Monday is today (0 days ago)
  // If today is Tuesday (2), Monday was 1 day ago, etc.
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(today);
  monday.setDate(today.getDate() + mondayOffset);
  
  const map = {};
  DAYS.forEach((dayName, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i); // Mon+0, Mon+1, ... Mon+6
    map[dayName] = d;
  });
  return { map, today };
};

const ServiceDetail = () => {
  const { id } = useParams();
  const [service, setService] = useState(null);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [step, setStep] = useState('experts');
  const [msg, setMsg] = useState('');
  const [paying, setPaying] = useState(false);
  const [payStatus, setPayStatus] = useState('');
  const [payProgress, setPayProgress] = useState(0);
  const [occupiedSlots, setOccupiedSlots] = useState([]);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`/api/services/${id}`).then(r => setService(r.data));
    axios.get(`/api/services/${id}/providers`).then(r => {
      setProviders(r.data.filter(p => p.providerDetails?.approved));
    });
  }, [id]);

  const selectProvider = async (p) => {
    if (!user) return navigate('/login');
    setSelectedProvider(p);
    try {
      const res = await axios.get(`/api/bookings/occupied/${p._id}`, { headers: { 'x-auth-token': token } });
      setOccupiedSlots(res.data);
    } catch (err) {
      console.error('Failed to fetch occupied slots', err);
    }
    setStep('slots');
  };

  const confirmBooking = async () => {
    if (paymentMethod === 'online') {
      setPaying(true);
      setPayStatus('Connecting to Secure Gateway...');
      setPayProgress(20);
      await new Promise(r => setTimeout(r, 800));
      
      setPayStatus('Verifying Card Details...');
      setPayProgress(50);
      await new Promise(r => setTimeout(r, 1000));

      setPayStatus('Processing Payment...');
      setPayProgress(85);
      await new Promise(r => setTimeout(r, 1200));

      setPayStatus('Payment Successful!');
      setPayProgress(100);
      await new Promise(r => setTimeout(r, 1000));
      setPaying(false);
    }
    try {
      await axios.post('/api/bookings', {
        service: id,
        provider: selectedProvider._id,
        date: selectedDate,
        slotLabel: selectedSlot,
        description,
        paymentMethod
      }, { headers: { 'x-auth-token': token } });
      setStep('success');
    } catch (err) {
      setMsg('❌ ' + (err.response?.data?.error || 'Booking failed'));
    }
  };

  if (!service) return <div className="container" style={{padding:'4rem',textAlign:'center'}}>Loading...</div>;

  return (
    <div className="container animate-up" style={{ paddingBottom: '4rem' }}>
      {/* Fake Razorpay Payment Modal */}
      {paying && (
        <div className="modal-overlay">
          <div className="razorpay-modal">
            <div className="razorpay-header">
              <div className="razorpay-logo">💳 Razorpay</div>
              <button className="razorpay-close" onClick={() => setPaying(false)}>✕</button>
            </div>
            <div className="razorpay-body">
              <div className="razorpay-amount">₹{service.rate}</div>
              <p className="razorpay-to">Paying to <strong>HomeService</strong></p>
              
              <div className="razorpay-status-container">
                {payProgress < 100 ? (
                  <>
                    <div className="razorpay-spinner"></div>
                    <p className="razorpay-status">{payStatus}</p>
                  </>
                ) : (
                  <>
                    <div className="razorpay-success-icon">✅</div>
                    <p className="razorpay-status" style={{color:'#22c55e'}}>{payStatus}</p>
                  </>
                )}
              </div>

              <div className="razorpay-methods">
                <span className={`razorpay-method ${payProgress > 20 ? 'active' : ''}`}>💳 Card</span>
                <span className="razorpay-method">🏦 UPI</span>
                <span className="razorpay-method">🏪 Net</span>
              </div>

              <div className="razorpay-progress-container">
                <div className="razorpay-progress-bar" style={{ width: `${payProgress}%` }}></div>
              </div>
            </div>
            <div className="razorpay-footer">
              <span>🔒 Secured by Razorpay Standard</span>
            </div>
          </div>
        </div>
      )}

      {/* Service Header */}
      <div className="service-detail-header glass">
        <div>
          <h1>{service.name}</h1>
          <p>{service.description}</p>
          <div className="service-badges">
            <span>⭐ Guaranteed Service</span>
            <span>⭐ Assured Reliability</span>
            <span>⭐ Trusted Service Network</span>
          </div>
        </div>
        <div className="service-rate-box">
          <span className="rate">₹{service.rate}</span>
          <small>/hr</small>
        </div>
      </div>

      {step === 'experts' && (
        <div className="animate-up">
          <h2 className="experts-title">Choose Your <span>Service Expert</span></h2>
          {providers.length > 0 ? (
            <div className="experts-grid">
              {providers.map(p => (
                <div key={p._id} className="expert-card glass">
                  <div className="expert-avatar">👤</div>
                  <div className="expert-info">
                    <h3>{p.username}</h3>
                    <p>📍 City: {p.providerDetails?.city || 'N/A'}</p>
                    <p>⭐ Rating: {p.providerDetails?.rating || 0}/5</p>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => selectProvider(p)}>Book Slot</button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state glass">
              <p>No experts registered for this service yet. Check back soon!</p>
            </div>
          )}
          <div className="pricing-note glass animate-up" style={{ animationDelay: '0.2s' }}>
            <p>💡 <span>Pro Tip:</span> Pricing may vary for each service provider based on their average rating.</p>
            <p>Higher the rating, higher the service charge! We ensure quality experts for every budget.</p>
          </div>
        </div>
      )}

      {step === 'slots' && selectedProvider && (() => {
        const { map: weekDates, today } = getWeekDates();
        return (
        <div>
          <h2 className="experts-title">Book Your Slot with <span style={{color:'var(--primary-color)'}}>{selectedProvider.username}</span></h2>
          <div className="slot-grid glass">
            <table className="slot-table">
              <thead>
                <tr>
                  <th>Time Slot</th>
                  {DAYS.map(d => {
                    const dt = weekDates[d];
                    const isPast = dt.getTime() <= today.getTime(); // today and before = not bookable
                    return <th key={d} style={isPast ? {opacity:0.35} : {}}>{d.slice(0,3)}<br/><small>{dt.getDate()}/{dt.getMonth()+1}</small></th>;
                  })}
                </tr>
              </thead>
              <tbody>
                {Object.entries(SLOTS).map(([key, label]) => (
                  <tr key={key}>
                    <td className="slot-label">{label}</td>
                    {DAYS.map(day => {
                      const dt = weekDates[day];
                      const dateStr = dt.toISOString().split('T')[0];
                      const isPast = dt.getTime() <= today.getTime();
                      const isOccupied = occupiedSlots.some(b => b.date.split('T')[0] === dateStr && b.slotLabel === `${day} ${label}`);
                      const avail = selectedProvider.providerDetails?.availability?.find(a => a.day === day);
                      const isMarked = avail ? avail[key] : false;
                      const isAvailable = isMarked && !isPast && !isOccupied;
                      const isSelected = selectedSlot === `${day} ${label}`;
                      const handleSlotClick = () => {
                        if (!isAvailable) return;
                        setSelectedSlot(`${day} ${label}`);
                        const y = dt.getFullYear();
                        const m = String(dt.getMonth() + 1).padStart(2, '0');
                        const d = String(dt.getDate()).padStart(2, '0');
                        setSelectedDate(`${y}-${m}-${d}`);
                      };
                      return (
                        <td key={day}
                          className={`slot-cell ${isAvailable ? 'available' : 'unavailable'} ${isOccupied ? 'occupied' : ''} ${isSelected ? 'selected' : ''} ${isPast ? 'past' : ''}`}
                          onClick={handleSlotClick}
                          style={(isPast || isOccupied) ? {opacity:0.3} : {}}>
                          {isPast ? '—' : (isOccupied ? '🔒' : (isMarked ? (isSelected ? '✅' : '🟢') : '—'))}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rate-chart glass" style={{marginTop:'1.5rem'}}>
            <h3>Rate Chart</h3>
            <table className="slot-table">
              <tbody>
                <tr><td>Upto 1 Hour</td><td>₹{service.rate}</td></tr>
                <tr><td>After 1 Hour</td><td>₹{Math.round(service.rate * 0.8)}</td></tr>
                <tr><td>After 1.5 Hours</td><td>₹{Math.round(service.rate * 1.2)}</td></tr>
                <tr><td>After 2 Hours</td><td>₹{Math.round(service.rate * 1.5)}</td></tr>
                <tr><td>After 2.5 Hours</td><td>₹{Math.round(service.rate * 1.7)}</td></tr>
                <tr><td>Upto 3 Hrs</td><td>₹{Math.round(service.rate * 2)}</td></tr>
              </tbody>
            </table>
            <small style={{color:'#ef4444'}}>*Including Base Price. To be Paid in Advance, either online or in person.</small>
          </div>

          {selectedSlot && (
            <div className="confirm-section glass">
              <h2>Confirm Your Booking</h2>
              <p style={{textAlign:'center',color:'#64748b',marginBottom:'1rem'}}>Please verify that you want to book the selected slot.</p>
              <div className="booking-summary">
                <h3 style={{color:'var(--primary-color)',marginBottom:'0.5rem'}}>Booking Summary</h3>
                <p><strong>Service:</strong> {service.name}</p>
                <p><strong>Provider:</strong> {selectedProvider.username}</p>
                <p><strong>Slot Date:</strong> {selectedDate && new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
                <p><strong>Slot Time:</strong> {selectedSlot.split(' ').slice(1).join(' ')}</p>
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <div className="radio-group">
                  <label><input type="radio" name="payment" value="cod" checked={paymentMethod==='cod'} onChange={() => setPaymentMethod('cod')} /> 💵 Cash On Delivery</label>
                  <label><input type="radio" name="payment" value="online" checked={paymentMethod==='online'} onChange={() => setPaymentMethod('online')} /> 💳 Pay Online (Razorpay)</label>
                </div>
              </div>
              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe your issue..." className="form-input" rows="3" />
              </div>
              {msg && <div className="error-msg">{msg}</div>}
              <button className="btn btn-primary btn-block" onClick={confirmBooking}>
                Confirm Booking
              </button>
            </div>
          )}
          <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={() => { setStep('experts'); setSelectedSlot(''); }}>← Back to Experts</button>
        </div>
        );
      })()}
      {step === 'success' && (
        <div className="success-page glass">
          <div className="success-icon">✅</div>
          <h2>Success!</h2>
          <p>Request has been sent. The provider will confirm your booking shortly.</p>
          {paymentMethod === 'online' && <p style={{color:'#166534',fontWeight:600}}>💳 Payment of ₹{service.rate} processed successfully!</p>}
          <button className="btn btn-primary" onClick={() => navigate('/bookings')}>View My Bookings</button>
        </div>
      )}
    </div>
  );
};

export default ServiceDetail;
