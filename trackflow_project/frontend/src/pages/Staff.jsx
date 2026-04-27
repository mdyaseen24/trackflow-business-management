import React, { useState, useEffect } from 'react';
import { BASE_URL } from '../api';
import { Plus, Trash2, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function Staff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addToast } = useToast();
  
  // Security Restrictions
  const userRole = localStorage.getItem('trackflow_role') || 'Admin';
  const isAdmin = userRole === 'Admin';
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', role: '', salary: '', join_date: '' });

  const fetchStaff = () => {
    setLoading(true);
    fetch(`${BASE_URL}/staff`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch staff');
        return res.json();
      })
      .then(data => {
        setStaff(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      addToast('Error: Staff addition restricted to Admins.', 'error');
      return;
    }
    fetch(`${BASE_URL}/staff`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to add staff');
        return res.json();
      })
      .then(() => {
        setFormData({ name: '', role: '', salary: '', join_date: '' });
        setIsModalOpen(false);
        addToast('Staff member successfully brought aboard!', 'success');
        fetchStaff();
      })
      .catch(err => {
        addToast('Failure executing add module', 'error');
      });
  };

  const handleDelete = (id) => {
    if (!isAdmin) {
      addToast('Error: Staff removal restricted to Admins.', 'error');
      return;
    }
    if (!window.confirm("Are you sure you want to delete this staff member?")) return;
    fetch(`${BASE_URL}/staff/${id}`, {
      method: 'DELETE'
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to delete staff member');
        return res.json();
      })
      .then(() => {
        addToast('Staff member permanently removed.', 'success');
        fetchStaff();
      })
      .catch(err => {
        addToast('Failure attempting deletion', 'error');
      });
  };

  return (
    <div className="page staff">
      <div className="page-header">
        <h1 className="page-title">Directory</h1>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} /> Add Member
          </button>
        )}
      </div>

      {error && <div className="error" style={{marginBottom: '1.5rem'}}>{error}</div>}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Salary</th>
              <th>Join Date</th>
              {isAdmin && <th style={{textAlign: 'right'}}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={isAdmin ? "6" : "5"} style={{textAlign: 'center', padding: '2rem'}}>Loading...</td></tr>
            ) : staff.length === 0 ? (
              <tr><td colSpan={isAdmin ? "6" : "5"} style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)'}}>No staff found.</td></tr>
            ) : (
              staff.map(row => (
                <tr key={row.id}>
                  <td style={{fontWeight: '600', color: 'var(--text-secondary)'}}>#{row.id}</td>
                  <td>
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                      <div className="avatar" style={{width: 32, height: 32, fontSize: '0.8rem'}}>{row.name.charAt(0)}</div>
                      <span style={{fontWeight: '500'}}>{row.name}</span>
                    </div>
                  </td>
                  <td><span className="badge" style={{background: '#F3F4F6', color: '#1F2937'}}>{row.role}</span></td>
                  <td style={{fontWeight: '500'}}>₹{row.salary}</td>
                  <td style={{color: 'var(--text-secondary)'}}>{row.join_date}</td>
                  {isAdmin && (
                    <td style={{textAlign: 'right'}}>
                      <button className="action-btn delete" onClick={() => handleDelete(row.id)} title="Remove Member">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Staff Modal */}
      {isModalOpen && isAdmin && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Staff Member</h3>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddStaff}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label>Assigned Role</label>
                <input type="text" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} required placeholder="e.g. Sales Associate" />
              </div>
              <div style={{display: 'flex', gap: '1rem'}}>
                <div className="form-group" style={{flex: 1}}>
                  <label>Salary (₹)</label>
                  <input type="number" value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value})} required placeholder="0" />
                </div>
                <div className="form-group" style={{flex: 1}}>
                  <label>Start Date</label>
                  <input type="date" value={formData.join_date} onChange={e => setFormData({...formData, join_date: e.target.value})} required />
                </div>
              </div>
              <div style={{display: 'flex', gap: '1rem', marginTop: '1.5rem'}}>
                <button type="button" className="btn btn-outline" style={{flex: 1}} onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{flex: 1}}>Confirm Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
