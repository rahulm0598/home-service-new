import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar glass">
      <div className="container nav-content">
        <Link to="/" className="nav-logo">🏠 <span>HomeService</span></Link>
        <div className="nav-links">
          <Link to="/" className="nav-item">Home</Link>
          {user ? (
            user.role === 'admin' ? (
              <>
                <Link to="/admin" className="nav-item">Panel</Link>
                <span className="nav-user">👑 Admin</span>
                <button onClick={handleLogout} className="btn-logout">Logout</button>
              </>
            ) : user.role === 'provider' ? (
              <>
                <Link to="/dashboard" className="nav-item">Dashboard</Link>
                <span className="nav-user">🔧 {user.username}</span>
                <button onClick={handleLogout} className="btn-logout">Logout</button>
              </>
            ) : (
              <>
                <Link to="/services" className="nav-item">Services</Link>
                <Link to="/bookings" className="nav-item">My Bookings</Link>
                <span className="nav-user">Hi, {user.username}</span>
                <button onClick={handleLogout} className="btn-logout">Logout</button>
              </>
            )
          ) : (
            <>
              <Link to="/services" className="nav-item">Services</Link>
              <Link to="/login" className="nav-item">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join Now</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
