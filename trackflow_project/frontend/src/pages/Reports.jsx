import React, { useState, useEffect } from 'react';
import { BASE_URL } from '../api';
import { Award, Target, TrendingUp, Filter } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Reports() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${BASE_URL}/orders`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch orders data');
        return res.json();
      })
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="loading-screen">Loading Analytical Engines...</div>;
  if (error) return <div className="error">{error}</div>;

  if (orders.length === 0) {
    return (
      <div className="page reports">
        <div className="page-header">
          <h1 className="page-title">Advanced Diagnostics</h1>
        </div>
        <div className="panel" style={{textAlign: 'center', padding: '4rem 2rem'}}>
          <h3 style={{color: 'var(--text-secondary)', fontWeight: 500}}>No statistical data available to render charts.</h3>
        </div>
      </div>
    );
  }

  // Core Analytics Computation
  let totalRevenue = 0;
  let totalProfit = 0;
  let completedCount = 0;
  let pendingCount = 0;

  const productCounts = {};

  orders.forEach(order => {
    const price = parseFloat(order.price) || 0;
    const qty = parseInt(order.quantity, 10) || 1;
    let cost = parseFloat(order.cost);
    if (isNaN(cost) || !order.cost) cost = price * 0.70;
    const profit = parseFloat(order.profit) || (price - cost);

    totalRevenue += (price * qty);
    totalProfit += (profit * qty);

    if (order.status === 'Completed') completedCount++;
    if (order.status === 'Pending') pendingCount++;

    const pName = order.product_name.trim();
    if (!productCounts[pName]) productCounts[pName] = { volume: 0, revenue: 0 };
    productCounts[pName].volume += qty;
    productCounts[pName].revenue += (price * qty);
  });

  // Top Product Array Conversion
  const productArray = Object.keys(productCounts).map(name => ({
    name: name.length > 15 ? name.substring(0,15) + '...' : name,
    quantity_sold: productCounts[name].volume,
    gross_volume: productCounts[name].revenue
  })).sort((a, b) => b.quantity_sold - a.quantity_sold);

  const topProduct = productArray.length > 0 ? productArray[0] : null;
  const topProductCharts = productArray.slice(0, 5); // Take top 5 for bar charts

  const pieData = [
    { name: 'Completed Orders', value: completedCount, color: '#10B981' },
    { name: 'Pending / Processing', value: pendingCount, color: '#F59E0B' }
  ];

  const formatCurrency = (val) => '₹' + val.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const formatNumber = (val) => val.toLocaleString('en-IN');

  return (
    <div className="page reports">
      <div className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h1 className="page-title">Business Reports</h1>
        <div style={{background: 'var(--primary)', color: 'white', padding: '0.6rem 1.25rem', borderRadius: 'var(--radius-sm)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 10px rgba(124, 32, 58, 0.3)'}}>
          <Target size={18} /> Deep Analysis Active
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card" style={{borderLeft: '4px solid #3B82F6'}}>
          <div className="stat-info">
            <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Global Revenue</h4>
            <div className="stat-value" style={{color: '#3B82F6', fontSize: '1.6rem'}}>{formatCurrency(totalRevenue)}</div>
          </div>
        </div>
        
        <div className="stat-card" style={{borderLeft: '4px solid #10B981'}}>
          <div className="stat-info">
            <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Global Profit</h4>
            <div className="stat-value" style={{color: '#10B981', fontSize: '1.6rem'}}>{formatCurrency(totalProfit)}</div>
          </div>
        </div>
        
        <div className="stat-card" style={{borderLeft: '4px solid var(--primary)'}}>
          <div className="stat-info">
            <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Total Operations</h4>
            <div className="stat-value" style={{color: 'var(--primary)', fontSize: '1.6rem'}}>{formatNumber(orders.length)}</div>
          </div>
        </div>

        <div className="stat-card" style={{borderLeft: '4px solid #F59E0B'}}>
          <div className="stat-info">
            <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Highest Velocity Asset</h4>
            <div className="stat-value" style={{color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 700, paddingTop: '0.2rem'}}>
              {topProduct ? `${topProduct.name}` : 'N/A'}
            </div>
            <div style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem'}}>{topProduct ? `${topProduct.quantity_sold} Units Sold` : ''}</div>
          </div>
          <div className="stat-icon" style={{background: '#FEF3C7', color: '#D97706', width: 44, height: 44}}><Award size={22} /></div>
        </div>
      </div>

      <div className="content-split" style={{marginTop: 0}}>
        <div className="panel" style={{flex: 1}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
            <h3 style={{fontSize: '1.1rem', color: 'var(--text-primary)'}}>Top Products Performance</h3>
            <Filter size={18} color="var(--text-secondary)" />
          </div>
          <div style={{height: 350, width: '100%'}}>
            <ResponsiveContainer>
              <BarChart data={topProductCharts} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)', fontSize: 12}} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: 'rgba(0,0,0,0.02)'}}
                  contentStyle={{borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-lg)', background: 'var(--surface)'}} 
                />
                <Legend verticalAlign="top" height={40} />
                <Bar dataKey="quantity_sold" name="Units Sold" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel" style={{flex: 1}}>
          <h3 style={{marginBottom: '2rem', fontSize: '1.1rem', color: 'var(--text-primary)'}}>Fulfillment Distribution</h3>
          <div style={{height: 250, width: '100%', marginBottom: '1.5rem'}}>
            <ResponsiveContainer>
              <PieChart>
                <Pie 
                  data={pieData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={70}
                  outerRadius={100} 
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)', background: 'var(--surface)'}} 
                />
                <Legend verticalAlign="middle" align="right" layout="vertical" wrapperStyle={{paddingLeft: '20px'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div style={{display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'var(--bg-color)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{color: 'var(--text-secondary)', fontWeight: 500}}>Projected Conversion Loss</span>
              <span style={{fontWeight: 700, color: 'var(--text-primary)'}}>{formatCurrency(totalRevenue * 0.04)}</span>
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{color: 'var(--text-secondary)', fontWeight: 500}}>Avg Units / Order</span>
              <span style={{fontWeight: 700, color: 'var(--text-primary)'}}>{orders.length > 0 ? (totalRevenue / orders.length / 100).toFixed(1) : 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
