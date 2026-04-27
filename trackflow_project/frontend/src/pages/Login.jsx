import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Briefcase, ArrowRight } from 'lucide-react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [role, setRole] = useState('Admin');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }

    // Mock Authentication
    localStorage.setItem("businessName", businessName.trim() || "TrackFlow");
    localStorage.setItem("trackflow_role", role);
    onLogin(username.trim());
    navigate('/');
  };

  return (
    <div className="login-split-container">
      {/* Left Branding Side */}
      <div className="login-branding">
        <div className="branding-graphics">
          <div className="circle-1"></div>
          <div className="circle-2"></div>
        </div>
        
        <div className="login-branding-content">
          <div className="logo-box">TF</div>
          <h1>TrackFlow</h1>
          <p className="tagline">Smart Business Management System</p>
        </div>
        
        <div className="login-footer-text">
          &copy; {new Date().getFullYear()} TrackFlow Business Suite
        </div>
      </div>

      {/* Right Form Side */}
      <div className="login-form-side">
        <div className="login-form-card">
          <div className="login-form-header">
            <h2>Welcome Back</h2>
            <p>Please sign in to continue to your dashboard.</p>
          </div>
          
          {error && <div className="login-error-msg">{error}</div>}

          <form onSubmit={handleSubmit} className="premium-form">
            <div className="input-group">
              <label>Select Role</label>
              <div className="input-wrapper">
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  style={{width: '100%', padding: '0.9rem 1rem 0.9rem 1.25rem', border: '2px solid var(--border-color)', borderRadius: '12px', fontSize: '0.95rem', background: 'var(--bg-color)', color: 'var(--text-primary)', transition: 'all 0.2s ease', cursor: 'pointer', appearance: 'none'}}
                >
                  <option value="Admin">Admin</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label>Business Name</label>
              <div className="input-wrapper">
                <Briefcase className="input-icon" size={18} />
                <input 
                  type="text" 
                  placeholder="e.g. Acme Corp (Optional)" 
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label>Username</label>
              <div className="input-wrapper">
                <User className="input-icon" size={18} />
                <input 
                  type="text" 
                  placeholder="Enter your username" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock className="input-icon" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="login-submit-btn">
              Sign In <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
