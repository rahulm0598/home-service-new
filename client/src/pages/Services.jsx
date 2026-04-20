import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Services = () => {
  const [services, setServices] = useState([]);
  const navigate = useNavigate();

  const getIcon = (name) => {
    const n = name.toLowerCase();
    if (n.includes('electric')) return '⚡';
    if (n.includes('plumb')) return '🚰';
    if (n.includes('pest')) return '🐜';
    if (n.includes('clean')) return '🧹';
    if (n.includes('paint')) return '🎨';
    if (n.includes('repair')) return '🛠️';
    if (n.includes('ac')) return '❄️';
    return '🏠';
  };

  useEffect(() => {
    axios.get('/api/services').then(res => setServices(res.data)).catch(console.error);
  }, []);

  return (
    <div className="services-page container animate-up">
      <div className="section-header">
        <h1 className="section-title">Professional <span>Services</span></h1>
        <p className="section-subtitle">Top-rated experts available for all your home needs. Transparent pricing and guaranteed satisfaction.</p>
      </div>
      <div className="services-grid">
        {services.map(service => (
          <div key={service._id} className="service-card glass" onClick={() => navigate(`/services/${service._id}`)} style={{ cursor: 'pointer' }}>
            <div className="service-icon-wrapper">
              <div className="service-main-icon">{getIcon(service.name)}</div>
              <span className="service-category-tag">{service.category}</span>
            </div>
            <div className="service-content">
              <h3>{service.name}</h3>
              <p>{service.description}</p>
            </div>
            <div className="service-footer">
              <div className="rate-info">
                <small>Starting from</small>
                <span className="rate">₹{service.rate}</span>
              </div>
              <button className="btn btn-primary btn-sm btn-icon">
                View Experts <span className="arrow">→</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Services;
