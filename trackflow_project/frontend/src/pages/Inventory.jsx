import React, { useState, useEffect } from 'react';
import { Package, Plus, Trash2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const { addToast } = useToast();
  
  // Security Restrictions
  const userRole = localStorage.getItem('trackflow_role') || 'Admin';
  const isAdmin = userRole === 'Admin';
  
  const [formData, setFormData] = useState({ product_name: '', stock_quantity: '' });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("trackflow_inventory");
      if (saved) {
        setInventory(JSON.parse(saved));
      } else {
        const seed = [
          { id: Date.now(), product_name: 'Premium Widget', stock_quantity: 50 },
          { id: Date.now()+1, product_name: 'Standard Widget', stock_quantity: 120 }
        ];
        setInventory(seed);
        localStorage.setItem("trackflow_inventory", JSON.stringify(seed));
      }
    } catch {
      setInventory([]);
    }
  }, []);

  const saveToLocal = (newInv) => {
    setInventory(newInv);
    localStorage.setItem("trackflow_inventory", JSON.stringify(newInv));
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      addToast('Error: Adding stock restricted to Admins.', 'error');
      return;
    }
    
    // Check if exists
    const query = formData.product_name.toLowerCase().trim();
    const existing = inventory.find(i => i.product_name.toLowerCase().trim() === query);
    
    if (existing) {
      // Update
      const updated = inventory.map(i => {
        if (i.id === existing.id) {
          return { ...i, stock_quantity: i.stock_quantity + parseInt(formData.stock_quantity, 10) };
        }
        return i;
      });
      saveToLocal(updated);
      addToast('Stock quantity updated successfully.', 'success');
    } else {
      // New
      const newItem = {
        id: Date.now(),
        product_name: formData.product_name,
        stock_quantity: parseInt(formData.stock_quantity, 10)
      };
      saveToLocal([...inventory, newItem]);
      addToast('New product added to inventory.', 'success');
    }
    setFormData({ product_name: '', stock_quantity: '' });
  };

  const handleDelete = (id) => {
    if (!isAdmin) {
      addToast('Error: Removing stock restricted to Admins.', 'error');
      return;
    }
    if (!window.confirm("Delete this product from inventory?")) return;
    const filtered = inventory.filter(i => i.id !== id);
    saveToLocal(filtered);
    addToast('Product successfully deleted.', 'info');
  };

  return (
    <div className="page inventory">
      <div className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <h1 className="page-title">Inventory Control</h1>
        <div style={{background: 'var(--surface)', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-md)', fontWeight: 600, color: 'var(--primary)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
          <Package size={20} /> Active Products: {inventory.length}
        </div>
      </div>

      <div className="content-split" style={{marginTop: 0}}>
        {isAdmin && (
          <div className="form-section panel">
            <h3 style={{marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--text-secondary)'}}>Add / Update Stock</h3>
            <form className="data-form" onSubmit={handleAddProduct}>
              <div className="form-group">
                <label>Product Name</label>
                <input type="text" value={formData.product_name} onChange={e => setFormData({...formData, product_name: e.target.value})} required placeholder="e.g. Premium Widget" />
              </div>
              <div className="form-group">
                <label>Add Stock Quantity</label>
                <input type="number" value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: e.target.value})} required placeholder="0" />
              </div>
              <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '0.5rem'}}>
                <Plus size={18} /> Process Inventory
              </button>
            </form>
            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '1rem', lineHeight: '1.5'}}>
              * If the product name already exists in your local ledger, the engine will automatically aggregate the quantities instead of duplicating rows.
            </p>
          </div>
        )}

        <div className="table-section" style={{flex: isAdmin ? 2 : 1}}>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th style={{textAlign: 'center'}}>Stock Level</th>
                  {isAdmin && <th style={{textAlign: 'right'}}>Admin Options</th>}
                </tr>
              </thead>
              <tbody>
                {inventory.length === 0 ? (
                  <tr><td colSpan={isAdmin ? "3" : "2"} style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)'}}>No inventory found.</td></tr>
                ) : (
                  inventory.map(row => (
                    <tr key={row.id}>
                      <td style={{fontWeight: '600', color: 'var(--text-primary)'}}>{row.product_name}</td>
                      <td style={{textAlign: 'center'}}>
                        {row.stock_quantity <= 0 ? (
                          <span className="badge" style={{background: 'var(--danger-bg)', color: 'var(--danger)'}}>Out of Stock</span>
                        ) : row.stock_quantity < 20 ? (
                          <span className="badge" style={{background: '#FEF3C7', color: '#D97706'}}>{row.stock_quantity} Low</span>
                        ) : (
                          <span className="badge" style={{background: '#D1FAE5', color: '#10B981'}}>{row.stock_quantity} Units</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td style={{textAlign: 'right'}}>
                          <button type="button" className="action-btn delete" onClick={() => handleDelete(row.id)} title="Delete Item">
                            <Trash2 size={16} />
                          </button>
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
