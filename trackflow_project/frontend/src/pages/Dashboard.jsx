import React, { useState, useEffect } from 'react';
import { BASE_URL } from '../api';
import { ShoppingCart, Clock, CheckCircle, TrendingUp, DollarSign } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const businessName = localStorage.getItem("businessName") || "TrackFlow";

  // Mock chart data to simulate a professional SaaS dashboard
  const mockRevenueData = [
    { name: 'Jan', revenue: 4000, profit: 2400 },
    { name: 'Feb', revenue: 3000, profit: 1398 },
    { name: 'Mar', revenue: 2000, profit: 9800 },
    { name: 'Apr', revenue: 2780, profit: 3908 },
    { name: 'May', revenue: 1890, profit: 4800 },
    { name: 'Jun', revenue: 2390, profit: 3800 },
    { name: 'Jul', revenue: 3490, profit: 4300 },
  ];

  const mockOrderData = [
    { name: 'Jan', orders: 45 },
    { name: 'Feb', orders: 52 },
    { name: 'Mar', orders: 38 },
    { name: 'Apr', orders: 65 },
    { name: 'May', orders: 48 },
    { name: 'Jun', orders: 74 },
    { name: 'Jul', orders: 85 },
  ];

  useEffect(() => {
    fetch(`${BASE_URL}/orders`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch orders schema for dashboard');
        return res.json();
      })
      .then(orders => {
        let totalRev = 0;
        let pending = 0;
        let completed = 0;

        orders.forEach(order => {
          const price = parseFloat(order.price) || 0;
          const qty = parseInt(order.quantity, 10) || 1;
          totalRev += (price * qty);
          
          if (order.status === 'Pending') pending++;
          if (order.status === 'Completed') completed++;
        });

        setData({
          total_orders: orders.length,
          pending_orders: pending,
          completed_orders: completed,
          total_revenue: totalRev.toLocaleString('en-IN', { maximumFractionDigits: 2 })
        });
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading-screen">Loading Dashboard...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="page dashboard">
      <div className="page-header">
        <h1 className="page-title">Welcome to {businessName}</h1>
        <button className="btn btn-primary">Download Report</button>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-info">
            <h4>Total Orders</h4>
            <div className="stat-value">{data?.total_orders || 0}</div>
          </div>
          <div className="stat-icon"><ShoppingCart size={24} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h4>Pending</h4>
            <div className="stat-value">{data?.pending_orders || 0}</div>
          </div>
          <div className="stat-icon" style={{color: '#F59E0B', background: '#FEF3C7'}}><Clock size={24} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h4>Completed</h4>
            <div className="stat-value">{data?.completed_orders || 0}</div>
          </div>
          <div className="stat-icon" style={{color: '#10B981', background: '#D1FAE5'}}><CheckCircle size={24} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h4>Revenue</h4>
            <div className="stat-value" style={{color: '#10B981'}}>₹{data?.total_revenue || 0}</div>
          </div>
          <div className="stat-icon"><TrendingUp size={24} /></div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="content-split" style={{marginTop: '0', marginBottom: '2rem'}}>
        <div className="panel" style={{flex: 1}}>
          <h3 style={{marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-secondary)'}}>Revenue vs Profit</h3>
          <div style={{height: 250, width: '100%'}}>
            <ResponsiveContainer>
              <BarChart data={mockRevenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2DBD6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B5E62', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B5E62', fontSize: 12}} dx={-10} />
                <Tooltip cursor={{fill: '#F4F1EA'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'}} />
                <Bar dataKey="revenue" fill="#7C203A" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="profit" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel" style={{flex: 1}}>
          <h3 style={{marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-secondary)'}}>Orders Trend</h3>
          <div style={{height: 250, width: '100%'}}>
            <ResponsiveContainer>
              <LineChart data={mockOrderData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2DBD6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B5E62', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B5E62', fontSize: 12}} dx={-10} />
                <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)'}} />
                <Line type="monotone" dataKey="orders" stroke="#F59E0B" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="panel" style={{marginTop: '0'}}>
        <h3 style={{marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-secondary)'}}>Recent Activity</h3>
        <ul style={{listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          <li style={{display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)'}}>
            <div style={{width: 32, height: 32, borderRadius: '50%', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10B981'}}><CheckCircle size={16} /></div>
            <div>
              <p style={{fontWeight: 600, fontSize: '0.95rem'}}>Order #1042 Completed</p>
              <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>2 minutes ago</p>
            </div>
          </li>
          <li style={{display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)'}}>
            <div style={{width: 32, height: 32, borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3B82F6'}}><ShoppingCart size={16} /></div>
            <div>
              <p style={{fontWeight: 600, fontSize: '0.95rem'}}>New Order #1043 Received</p>
              <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>15 minutes ago</p>
            </div>
          </li>
          <li style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
            <div style={{width: 32, height: 32, borderRadius: '50%', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B'}}><Clock size={16} /></div>
            <div>
              <p style={{fontWeight: 600, fontSize: '0.95rem'}}>System Update Pending</p>
              <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>1 hour ago</p>
            </div>
          </li>
        </ul>
      </div>

    </div>
  );
}
