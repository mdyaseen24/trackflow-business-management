import React, { useState, useEffect } from 'react';
import { BASE_URL } from '../api';
import { Download, FileText, CheckCircle } from 'lucide-react';
import { jsPDF } from "jspdf";

export default function Invoice() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [invoiceStatus, setInvoiceStatus] = useState(null);
  const [invoiceDetails, setInvoiceDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const businessName = localStorage.getItem("businessName") || "TrackFlow";

  useEffect(() => {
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
  }, []);

  const handleGenerateInvoice = () => {
    if (!selectedOrder) return;
    setInvoiceStatus('Generating...');
    setError('');
    
    const order = orders.find(o => o.id.toString() === selectedOrder.toString());
    
    if (order) {
      const price = parseFloat(order.price) || 0;
      const quantity = parseInt(order.quantity, 10) || 1;
      
      setInvoiceDetails({
        ...order,
        total_price: price * quantity,
        price_per_unit: price,
        date: new Date().toLocaleDateString()
      });
      setInvoiceStatus('Invoice Generated Successfully!');
    } else {
      setError('Error: Order could not be found locally.');
      setInvoiceStatus(null);
    }
  };

  const handleDownloadPDF = () => {
    if (!invoiceDetails) return;
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(124, 32, 58); // Dark Cherry Red
      doc.text(businessName.toUpperCase(), 14, 20);
      
      doc.setFontSize(16);
      doc.setTextColor(31, 21, 32); 
      doc.text("INVOICE", 170, 20);
      
      // Metadata
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(107, 94, 98);
      doc.text(`Order Reference: #${invoiceDetails.id}`, 14, 30);
      doc.text(`Date: ${invoiceDetails.date}`, 14, 35);
      
      // Separation Line
      doc.setDrawColor(226, 219, 214);
      doc.line(14, 42, 196, 42); 
      
      // Table Header
      doc.setFont("helvetica", "bold");
      doc.setTextColor(31, 21, 32);
      doc.text("Description", 14, 52);
      doc.text("Quantity", 110, 52);
      doc.text("Unit Price", 140, 52);
      doc.text("Total Amount", 170, 52);
      
      doc.line(14, 56, 196, 56); 
      
      // Table Content
      doc.setFont("helvetica", "normal");
      doc.text(invoiceDetails.product_name || "N/A", 14, 66);
      doc.text(invoiceDetails.quantity.toString(), 110, 66);
      doc.text(`Rs. ${invoiceDetails.price_per_unit.toFixed(2)}`, 140, 66);
      doc.text(`Rs. ${invoiceDetails.total_price.toFixed(2)}`, 170, 66);
      
      doc.line(14, 73, 196, 73); 
      
      // Summary Total
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Total Due:", 140, 85);
      doc.setTextColor(16, 185, 129); // Green
      doc.text(`Rs. ${invoiceDetails.total_price.toFixed(2)}`, 170, 85);
      
      // Footer
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text("Thank you for your business.", 105, 110, null, null, "center");
      
      // Save it
      doc.save(`Invoice_${invoiceDetails.id}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Failed to generate PDF. Make sure jsPDF is functioning.");
    }
  };

  return (
    <div className="page invoice">
      <div className="page-header" style={{marginBottom: '1rem'}}>
        <h1 className="page-title">Generate Invoice</h1>
      </div>

      {error && <div className="error" style={{marginBottom: '1.5rem'}}>{error}</div>}

      <div className="invoice-generator panel print-hidden" style={{display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem'}}>
        <div>
          <label style={{display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontWeight: 600}}>Select an Order to Invoice:</label>
          <div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap'}}>
            <select 
              value={selectedOrder} 
              onChange={(e) => {
                setSelectedOrder(e.target.value);
                setInvoiceDetails(null);
                setInvoiceStatus(null);
                setError('');
              }}
              className="select-order"
              style={{padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', flex: 1, minWidth: '250px'}}
            >
              <option value="" disabled>--- Select Order ---</option>
              {orders.map(o => (
                <option key={o.id} value={o.id}>
                  Order #{o.id} - {o.product_name} (₹{o.price})
                </option>
              ))}
            </select>
            <button 
              className="btn btn-primary" 
              onClick={handleGenerateInvoice}
              disabled={!selectedOrder}
            >
              <FileText size={18} /> Load Invoice Details
            </button>
          </div>
        </div>

        <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
          {loading && <span className="loading-text" style={{color: 'var(--primary)'}}>Loading orders...</span>}
          {invoiceStatus && <span style={{color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500}}><CheckCircle size={18}/> {invoiceStatus}</span>}
        </div>
      </div>

      {!invoiceDetails && selectedOrder && !invoiceStatus && (
        <div style={{textAlign: 'center', color: 'var(--text-secondary)', marginTop: '3rem'}}>
          <h3>No invoice data available. Click load to view details.</h3>
        </div>
      )}

      {invoiceDetails && (
        <div className="invoice-preview">
          <div className="invoice-actions print-hidden" style={{display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem'}}>
            <button className="btn btn-primary" onClick={handleDownloadPDF} style={{gap: '0.5rem'}}>
              <Download size={18} /> Download PDF
            </button>
          </div>
          
          <div className="invoice-paper" style={{
            background: 'white', padding: '3rem 4rem', borderRadius: '8px', 
            boxShadow: '0 10px 25px rgba(0,0,0,0.05)', maxWidth: '800px', margin: '0 auto', 
            borderTop: '8px solid var(--primary)', position: 'relative'
          }}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem'}}>
              <div>
                <h2 style={{fontSize: '2rem', color: 'var(--primary)', margin: 0, fontWeight: 800, letterSpacing: '-0.5px'}}>{businessName.toUpperCase()}</h2>
                <p style={{color: 'var(--text-secondary)', marginTop: '0.2rem'}}>B2B SaaS Dashboard</p>
              </div>
              <div style={{textAlign: 'right'}}>
                <h3 style={{fontSize: '1.5rem', color: 'var(--text-primary)', margin: 0, fontWeight: 700}}>INVOICE</h3>
                <p style={{color: 'var(--text-secondary)', marginTop: '0.2rem'}}>Order Reference: #{invoiceDetails.id}</p>
                <p style={{color: 'var(--text-secondary)'}}>Date: {invoiceDetails.date}</p>
              </div>
            </div>

            <div style={{marginBottom: '3rem', display: 'flex', justifyContent: 'space-between'}}>
              <div>
                <h4 style={{color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px', marginBottom: '0.5rem'}}>Billed To</h4>
                <p style={{fontWeight: 600, color: 'var(--text-primary)'}}>Customer Account</p>
              </div>
            </div>

            <table style={{width: '100%', borderCollapse: 'collapse', marginBottom: '2rem'}}>
              <thead>
                <tr style={{borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)'}}>
                  <th style={{padding: '1rem 0', textAlign: 'left', fontWeight: 600, fontSize: '0.9rem'}}>Product Name</th>
                  <th style={{padding: '1rem 0', textAlign: 'center', fontWeight: 600, fontSize: '0.9rem'}}>Quantity</th>
                  <th style={{padding: '1rem 0', textAlign: 'center', fontWeight: 600, fontSize: '0.9rem'}}>Price per unit</th>
                  <th style={{padding: '1rem 0', textAlign: 'right', fontWeight: 600, fontSize: '0.9rem'}}>Total Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{borderBottom: '1px solid #eee'}}>
                  <td style={{padding: '1.5rem 0', fontWeight: 500}}>{invoiceDetails.product_name}</td>
                  <td style={{padding: '1.5rem 0', textAlign: 'center'}}>{invoiceDetails.quantity}</td>
                  <td style={{padding: '1.5rem 0', textAlign: 'center'}}>₹{invoiceDetails.price_per_unit.toFixed(2)}</td>
                  <td style={{padding: '1.5rem 0', textAlign: 'right', fontWeight: 600}}>₹{invoiceDetails.total_price.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>

            <div style={{display: 'flex', justifyContent: 'flex-end'}}>
              <div style={{width: '300px'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', color: 'var(--text-secondary)'}}>
                  <span>Subtotal</span>
                  <span>₹{invoiceDetails.total_price.toFixed(2)}</span>
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)'}}>
                  <span>Tax (0%)</span>
                  <span>₹0.00</span>
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', padding: '1rem 0', fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)'}}>
                  <span>Total Due</span>
                  <span style={{background: 'var(--primary-light)', padding: '0.2rem 0.5rem', borderRadius: '4px'}}>₹{invoiceDetails.total_price.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div style={{marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #eee', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem'}}>
              <p>Thank you for doing business with {businessName}.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
