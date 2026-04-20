import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', phone: '', countryCode: '+91', role: 'customer', serviceId: '', city: ''
  });
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  useEffect(() => {
    axios.get('/api/services').then(r => setServices(r.data));
  }, []);

  const countries = [
    { code: '+91', iso: 'in', name: 'India' },
    { code: '+1', iso: 'us', name: 'USA' },
    { code: '+44', iso: 'gb', name: 'UK' },
    { code: '+1', iso: 'ca', name: 'Canada' },
    { code: '+61', iso: 'au', name: 'Australia' },
    { code: '+971', iso: 'ae', name: 'UAE' },
    { code: '+966', iso: 'sa', name: 'Saudi' },
    { code: '+49', iso: 'de', name: 'Germany' },
    { code: '+33', iso: 'fr', name: 'France' },
    { code: '+81', iso: 'jp', name: 'Japan' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validation
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Phone number must be exactly 10 digits');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const submissionData = {
        ...formData,
        phone: `${formData.countryCode} ${formData.phone}`
      };
      await register(submissionData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page animate-up">
      <div className="auth-card glass">
        <div className="auth-header">
          <div className="auth-icon-circle">✨</div>
          <h1>Join HomeService</h1>
          <p className="auth-subtitle">Join thousands of happy homeowners and verified professionals today</p>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Username</label>
            <input type="text" placeholder="Pick a unique name" onChange={e => setFormData({...formData, username: e.target.value})} required className="form-input" />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="your@email.com" onChange={e => setFormData({...formData, email: e.target.value})} required className="form-input" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Minimum 6 characters" onChange={e => setFormData({...formData, password: e.target.value})} required className="form-input" />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <div className="phone-input-group">
              <select 
                className="form-input country-select" 
                value={formData.countryCode} 
                onChange={e => setFormData({...formData, countryCode: e.target.value})}
                style={{ backgroundImage: `url(https://flagcdn.com/w20/${countries.find(c => c.code === formData.countryCode)?.iso}.png)`, backgroundRepeat: 'no-repeat', backgroundPosition: '10px center', paddingLeft: '40px' }}
              >
                {countries.map((c, i) => (
                  <option key={i} value={c.code}>
                     &nbsp; {c.code} ({c.iso.toUpperCase()})
                  </option>
                ))}
              </select>
              <input 
                type="text" 
                placeholder="10 digit number" 
                onChange={e => setFormData({...formData, phone: e.target.value})} 
                required 
                className="form-input" 
                maxLength="10"
              />
            </div>
          </div>
          <div className="form-group">
            <label>Account Type</label>
            <select onChange={e => setFormData({...formData, role: e.target.value})} className="form-input">
              <option value="customer">🏠 I need a service (Customer)</option>
              <option value="provider">🔧 I provide a service (Professional)</option>
            </select>
          </div>

          {formData.role === 'provider' && (
            <>
              <div className="form-group">
                <label>Select Your Service Expertise</label>
                <select onChange={e => setFormData({...formData, serviceId: e.target.value})} className="form-input" required>
                  <option value="">-- Choose a service --</option>
                  {services.map(s => (
                    <option key={s._id} value={s._id}>{s.name} ({s.category})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Your City</label>
                <input type="text" placeholder="e.g. Mumbai, Kannur" onChange={e => setFormData({...formData, city: e.target.value})} className="form-input" required />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating...' : 'Create My Account'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
