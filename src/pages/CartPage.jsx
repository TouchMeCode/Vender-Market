import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function CartPage() {
  const { items, updateQty, removeFromCart, total } = useCart();
  const navigate = useNavigate();

  // Group items by vendor if vendor information is available
  const groupedItems = items.reduce((acc, item) => {
    const vendorName = item.vendor?.username || 'General Vendor';
    if (!acc[vendorName]) acc[vendorName] = [];
    acc[vendorName].push(item);
    return acc;
  }, {});

  if (items.length === 0) {
    return (
      <div className="page-container">
        <div className="empty-state animate-fade-in">
          <span className="empty-icon">🛒</span>
          <h3>Your cart is empty</h3>
          <p>Add some products to get started</p>
          <button className="btn btn-teal" onClick={() => navigate("/")}>
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Your Cart</h1>
          <p className="page-subtitle">Review items before checkout</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/")}>← Continue shopping</button>
      </div>

      <div className="checkout-layout">
        <div className="animate-fade-in">
          {Object.entries(groupedItems).map(([vendor, vendorItems], idx) => (
            <div key={vendor} className="card" style={{ marginBottom: '24px', animationDelay: `${idx * 0.1}s` }}>
              <div className="card-header" style={{ background: 'var(--bg)', padding: '12px 24px' }}>
                <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <span style={{ fontSize: '1.2rem' }}>🏪</span> {vendor}
                </h3>
              </div>
              <div className="cart-items-list" style={{ padding: '0 16px' }}>
                {vendorItems.map((item) => (
                  <div key={item.id} className="cart-item" style={{ padding: '16px 8px' }}>
                    <img src={item.image} alt={item.name} className="cart-item-image" style={{ width: '80px', height: '80px' }} />
                    <div className="cart-item-info">
                      <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{item.name}</h4>
                      <p className="cart-item-price" style={{ color: 'var(--teal)', fontWeight: 'bold' }}>฿{item.price.toLocaleString()}</p>
                    </div>
                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button className="qty-btn" onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                        <span className="qty-value">{item.qty}</span>
                        <button className="qty-btn" onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                      </div>
                      <span className="cart-item-subtotal" style={{ fontWeight: '600', minWidth: '80px', textAlign: 'right' }}>
                        ฿{(item.price * item.qty).toLocaleString()}
                      </span>
                      <button className="btn-icon btn-delete" onClick={() => removeFromCart(item.id)} title="Remove item">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="animate-fade-in" style={{ animationDelay: ".15s" }}>
          <div className="card summary-card" style={{ position: 'sticky', top: '80px' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Order Summary</h2>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal ({items.length} items)</span>
                <span>฿{total.toLocaleString()}</span>
              </div>
              <div className="summary-row total-row" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '2px dashed var(--border)' }}>
                <span style={{ fontSize: '1.2rem' }}>Total</span>
                <span style={{ fontSize: '1.5rem', color: 'var(--teal)' }}>฿{total.toLocaleString()}</span>
              </div>
            </div>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '16px' }}>
              Shipping and taxes calculated at checkout
            </p>

            <button className="btn-pay" onClick={() => navigate('/checkout')} style={{ width: '100%', padding: '16px', fontSize: '1.1rem', fontWeight: 'bold', background: 'var(--text)' }}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
