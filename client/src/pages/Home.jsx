import React from 'react';
import { Link } from 'react-router-dom';
import heroVideo from '../assets/videos/banner3.mp4';
import homeGif from '../assets/gifs/home.gif';

const Home = () => {
  return (
    <div className="home-page">
      <header className="hero">
        <video autoPlay loop muted className="hero-video">
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="hero-overlay">
          <div className="hero-content">
            <h1 className="animate-up">Expert <span>Home Services</span> At Your Doorstep</h1>
            <p className="animate-up">Fast, reliable, and verified professionals for your every need. Trusted by thousands of happy homeowners.</p>
            <div className="cta-buttons animate-up">
              <Link to="/services" className="btn btn-primary">⚡ Explore Services</Link>
              <Link to="/register" className="btn btn-secondary">Join as Expert</Link>
            </div>
          </div>
        </div>
      </header>
      
      <section className="features-grid container">
        <div className="feature-card glass animate-up">
          <img src={homeGif} alt="Home" className="feature-icon" />
          <h2>Verified Professionals</h2>
          <p>Internal background checks and verification for your peace of mind.</p>
        </div>
        <div className="feature-card glass animate-up" style={{ animationDelay: '0.2s' }}>
          <div className="feature-icon-placeholder">🛡️</div>
          <h2>Secure Payments</h2>
          <p>Pay only when the work is completed to your satisfaction.</p>
        </div>
        <div className="feature-card glass animate-up" style={{ animationDelay: '0.4s' }}>
          <div className="feature-icon-placeholder">🕙</div>
          <h2>24/7 Support</h2>
          <p>Our dedicated team is always here to help you.</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
