import React, { useState, useEffect } from 'react';
import { BASE_URL } from '../api';
import { Plus, RefreshCw, Trash2, Search, Filter } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToast } = useToast();
  
  // Security Restrictions
  const userRole = localStorage.getItem('trackflow_role') || 'Admin';
  const isAdmin = userRole === 'Admin';
  
  // Form State
  const [formData, setFormData] = useState({ product_name: '', quantity: '', price: '', cost: '', status: 'Pending' });

  // Filtering State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchOrders = () => {
    setLoading(true);
    fetch(`${BASE_URL}/orders`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch orders');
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
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleAddOrder = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      addToast('Permission Denied: Only Admins can add orders.', 'error');
      return;
    }
    
    const priceVal = parseFloat(formData.price) || 0;
    const requestedQty = parseInt(formData.quantity, 10);
    
    // Immediate Local Inventory Stock Verification
    try {
      const currentInv = JSON.parse(localStorage.getItem('trackflow_inventory') || '[]');
      const queryName = formData.product_name.toLowerCase().trim();
      const invItemIndex = currentInv.findIndex(i => i.product_name.toLowerCase().trim() === queryName);
      
      if (invItemIndex !== -1) {
        if (currentInv[invItemIndex].stock_quantity < requestedQty) {
          addToast(`Error: Out of Stock! Only ${currentInv[invItemIndex].stock_quantity} left for ${currentInv[invItemIndex].product_name}.`, 'error');
          return;
        }
        // Deduct memory and flash update
        currentInv[invItemIndex].stock_quantity -= requestedQty;
        localStorage.setItem('trackflow_inventory', JSON.stringify(currentInv));
      }
    } catch (e) {
      console.warn("Skipping sync: inventory mapping failed.");
    }
    
    let costVal = parseFloat(formData.cost);
    
    if (isNaN(costVal)) {
      costVal = priceVal * 0.70; // 70% of price
    }
    
    const profitVal = parseFloat((priceVal - costVal).toFixed(2));
    costVal = parseFloat(costVal.toFixed(2));

    const payload = {
      ...formData,
      cost: costVal,
      profit: profitVal
    };

    fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to add order');
        return res.json();
      })
      .then(() => {
        setFormData({ product_name: '', quantity: '', price: '', cost: '', status: 'Pending' });
        addToast('Order added successfully', 'success');
        fetchOrders();
      })
      .catch(err => {
        addToast('Failed to add order: ' + err.message, 'error');
      });
  };

  const handleUpdateStatus = (row) => {
    if (!isAdmin) {
      addToast('Permission Denied', 'error');
      return;
    }
    const newStatus = row.status === 'Pending' ? 'Completed' : 'Pending';
    fetch(`${BASE_URL}/orders/${row.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...row, status: newStatus })
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to update status');
        return res.json();
      })
      .then(() => {
        addToast(`Order #${row.id} marked as ${newStatus}`, 'info');
        fetchOrders();
      })
      .catch(err => {
        addToast('Failed to update status', 'error');
      });
  };

  const handleDelete = (id) => {
    if (!isAdmin) {
      addToast('Permission Denied', 'error');
      return;
    }
    if (!window.confirm("Are you sure you want to delete this order?")) return;
    fetch(`${BASE_URL}/orders/${id}`, {
      method: 'DELETE'
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to delete order');
        return res.json();
      })
      .then(() => {
        addToast('Order deleted permanently', 'success');
        fetchOrders();
      })
      .catch(err => {
        addToast('Failed to delete order', 'error');
      });
  };

  // Filter Computation
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.product_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page orders">
      <div className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h1 className="page-title">Order Management</h1>
        <div style={{display: 'flex', gap: '1rem', background: 'var(--surface)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)'}}>
          <div className="input-wrapper" style={{minWidth: '250px'}}>
            <Search className="input-icon" size={16} style={{left: '0.75rem', top: '10px'}} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{padding: '0.5rem 1rem 0.5rem 2.25rem', border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem'}}
            />
          </div>
          <div style={{width: '1px', background: 'var(--border-color)', margin: '0 0.5rem'}}></div>
          <div className="input-wrapper">
            <Filter className="input-icon" size={16} color="var(--primary)" style={{left: '0.75rem', top: '10px'}} />
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{padding: '0.5rem 1rem 0.5rem 2.25rem', border: 'none', background: 'transparent', outline: 'none', fontSize: '0.9rem', cursor: 'pointer', appearance: 'none', color: 'var(--primary)', fontWeight: 600}}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>
      
      {error && <div className="error" style={{marginBottom: '1.5rem'}}>{error}</div>}

      <div className="content-split" style={{marginTop: 0}}>
        {isAdmin && (
          <div className="form-section panel">
            <h3 style={{marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-secondary)'}}>Create New Order</h3>
            <form className="data-form" onSubmit={handleAddOrder}>
              <div className="form-group">
                <label>Product Name</label>
                <input type="text" value={formData.product_name} onChange={e => setFormData({...formData, product_name: e.target.value})} required placeholder="e.g. Premium Widget" />
              </div>
              <div style={{display: 'flex', gap: '1rem'}}>
                <div className="form-group" style={{flex: 1}}>
                  <label>Quantity</label>
                  <input type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} required placeholder="0" />
                </div>
                <div className="form-group" style={{flex: 1}}>
                  <label>Price (₹)</label>
                  <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required placeholder="0.00" />
                </div>
                <div className="form-group" style={{flex: 1}}>
                  <label>Cost (₹) Auto 70%</label>
                  <input type="number" step="0.01" value={formData.cost} onChange={e => setFormData({...formData, cost: e.target.value})} placeholder="Auto" />
                </div>
              </div>
              <div className="form-group">
                <label>Initial Status</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '0.5rem'}}>
                <Plus size={18} /> Add Order
              </button>
            </form>
          </div>
        )}

        <div className="table-section" style={{flex: isAdmin ? 2 : 1}}>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Details</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Cost</th>
                  <th>Profit</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={isAdmin ? "8" : "7"} style={{textAlign: 'center', padding: '2rem'}}>Loading...</td></tr>
                ) : filteredOrders.length === 0 ? (
                  <tr><td colSpan={isAdmin ? "8" : "7"} style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)'}}>No orders found.</td></tr>
                ) : (
                  filteredOrders.map(row => (
                    <tr key={row.id}>
                      <td style={{fontWeight: '600', color: 'var(--text-secondary)'}}>#{row.id}</td>
                      <td style={{fontWeight: '500'}}>{row.product_name}</td>
                      <td>{row.quantity}</td>
                      <td style={{fontWeight: 600}}>₹{row.price}</td>
                      <td style={{color: 'var(--text-secondary)'}}>₹{row.cost || 'N/A'}</td>
                      <td style={{color: '#10B981', fontWeight: 600}}>₹{row.profit || 'N/A'}</td>
                      <td>
                        <span className={`badge ${row.status === 'Completed' ? 'badge-completed' : 'badge-pending'}`}>
                          {row.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td>
                          <div style={{display: 'flex', gap: '0.5rem'}}>
                            <button type="button" className="action-btn edit" onClick={() => handleUpdateStatus(row)} title="Toggle Status">
                              <RefreshCw size={16} />
                            </button>
                            <button type="button" className="action-btn delete" onClick={() => handleDelete(row.id)} title="Delete Order">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
