import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Users, BarChart3, FileText, LogOut, ChevronLeft, ChevronRight, Menu, Moon, Sun, Package, LineChart } from 'lucide-react';

export default function Sidebar({ onLogout, theme, toggleTheme }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const username = localStorage.getItem("trackflow_user") || "User";
  const businessName = localStorage.getItem("businessName") || "TrackFlow";

  const navItems = [
    { path: '/', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/orders', name: 'Orders', icon: <ShoppingCart size={20} /> },
    { path: '/inventory', name: 'Inventory', icon: <Package size={20} /> },
    { path: '/sales', name: 'Sales Stats', icon: <BarChart3 size={20} /> },
    { path: '/staff', name: 'Staff', icon: <Users size={20} /> },
    { path: '/invoice', name: 'Invoice', icon: <FileText size={20} /> },
    { path: '/reports', name: 'Analytics', icon: <LineChart size={20} /> }
  ];

  return (
    <>
      {/* Mobile toggle button (visible only on small screens) */}
      <button className="mobile-menu-btn" onClick={() => setCollapsed(!collapsed)}>
        <Menu size={24} />
      </button>

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!collapsed && <h2 className="sidebar-brand" style={{fontSize: '1.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}} title={businessName}>{businessName}</h2>}
          {collapsed && <h2 className="sidebar-brand-icon">{businessName.substring(0,2).toUpperCase()}</h2>}
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <div className="nav-icon">{item.icon}</div>
              {!collapsed && <span className="nav-text">{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme" style={{display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: '1rem', width: '100%', padding: collapsed ? '0.75rem 0' : '0.75rem 1rem', border: 'none', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', borderRadius: 'var(--radius-sm)', transition: 'all 0.2s', fontWeight: 500, marginBottom: '0.25rem'}}>
            {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            {!collapsed && <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>}
          </button>
          
          <div className="user-profile">
            <div className="avatar">{username.charAt(0).toUpperCase()}</div>
            {!collapsed && (
              <div className="user-info">
                <p className="user-name">{businessName.substring(0,6)} User</p>
                <p className="user-role">{localStorage.getItem("trackflow_role") || "Administrator"}</p>
              </div>
            )}
          </div>
          <button className="logout-btn" onClick={onLogout} title="Logout">
            <LogOut size={20} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
