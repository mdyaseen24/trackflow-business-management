import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ onLogout }) {
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const username = localStorage.getItem("trackflow_user") || "User";

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link to="/">TrackFlow</Link>
      </div>
      <div className="navbar-links">
        <Link to="/" className={isActive('/')}>Dashboard</Link>
        <Link to="/orders" className={isActive('/orders')}>Orders</Link>
        <Link to="/sales" className={isActive('/sales')}>Sales</Link>
        <Link to="/staff" className={isActive('/staff')}>Staff</Link>
        <Link to="/invoice" className={isActive('/invoice')}>Invoice</Link>
      </div>
      <div className="navbar-profile">
        <div className="profile-btn" onClick={() => setShowDropdown(!showDropdown)}>
          <span className="profile-icon">👤</span>
          <span className="profile-name">{username}</span>
          <span className="dropdown-arrow">▼</span>
        </div>
        {showDropdown && (
          <div className="profile-dropdown">
            <button onClick={() => {
              setShowDropdown(false);
              onLogout();
            }} className="btn btn-logout">Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
}
