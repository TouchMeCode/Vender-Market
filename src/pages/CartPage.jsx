import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

export default function CartPage() {
  const { items, updateQty, removeFromCart, total } = useCart();
  const { t, formatPrice, language } = useSettings();
  const navigate = useNavigate();

  // Group items by vendor if vendor information is available
  const groupedItems = items.reduce((acc, item) => {
    const vendorName = item.vendor?.username || 'General Vendor';
    if (!acc[vendorName]) acc[acc.length] = { name: vendorName, items: [] };
    
    // Find the vendor group index
    let vendorIndex = acc.findIndex(g => g.name === vendorName);
    if (vendorIndex === -1) {
        acc.push({ name: vendorName, items: [item] });
    } else {
        acc[vendorIndex].items.push(item);
    }
    return acc;
  }, []);

  // Simplified grouping fix
  const vendorsMap = {};
  items.forEach(item => {
    const vName = item.vendor?.username || 'General Vendor';
    if (!vendorsMap[vName]) vendorsMap[vName] = [];
    vendorsMap[vName].push(item);
  });

  if (items.length === 0) {
    return (
      <div className="page-container">
        <div className="empty-state animate-fade-in">
          <span className="empty-icon">🛒</span>
          <h3>{t('empty_cart_title')}</h3>
          <p>{t('empty_cart_desc')}</p>
          <button className="btn btn-teal" onClick={() => navigate("/")}>
            {t('discover_designs')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">{t('cart') || (language === 'th' ? 'ตะกร้าของคุณ' : 'Your Cart')}</h1>
          <p className="page-subtitle">{language === 'th' ? 'ตรวจสอบสินค้าในตะกร้าก่อนชำระเงิน' : 'Review items before checkout'}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/")}>← {t('continue_discovering')}</button>
      </div>

      <div className="checkout-layout">
        <div className="animate-fade-in">
          {Object.entries(vendorsMap).map(([vendor, vendorItems], idx) => (
            <div key={vendor} className="card" style={{ marginBottom: '24px', animationDelay: `${idx * 0.1}s` }}>
              <div className="card-header" style={{ background: 'var(--bg)', padding: '12px 24px', borderBottom: '1px solid #f1f5f9' }}>
                <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                  <span style={{ fontSize: '1.2rem' }}>🏪</span> {vendor}
                </h3>
              </div>
              <div className="cart-items-list" style={{ padding: '0 16px' }}>
                {vendorItems.map((item) => (
                  <div key={item.id + JSON.stringify(item.selectedVariant)} className="cart-item" style={{ padding: '16px 8px', borderBottom: '1px solid #f8fafc' }}>
                    <img src={item.image} alt={item.name} className="cart-item-image" style={{ width: '80px', height: '80px', borderRadius: '8px', objectFit: 'cover' }} />
                    <div className="cart-item-info">
                      <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{item.name}</h4>
                      {item.selectedVariant && (
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                          {Object.entries(item.selectedVariant).map(([k, v]) => (
                            <span key={k} style={{ fontSize: '0.7rem', padding: '2px 8px', background: '#f1f5f9', borderRadius: '4px', color: '#64748b', fontWeight: 600 }}>
                              {k}: {v}
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="cart-item-price" style={{ color: 'var(--teal)', fontWeight: 'bold' }}>{formatPrice(item.price)}</p>
                    </div>
                    <div className="cart-item-actions">
                      <div className="qty-control">
                        <button className="qty-btn" onClick={() => updateQty(item.id, item.qty - 1, item.selectedVariant)}>−</button>
                        <span className="qty-value">{item.qty}</span>
                        <button className="qty-btn" onClick={() => updateQty(item.id, item.qty + 1, item.selectedVariant)}>+</button>
                      </div>
                      <span className="cart-item-subtotal" style={{ fontWeight: '600', minWidth: '80px', textAlign: 'right' }}>
                        {formatPrice(item.price * item.qty)}
                      </span>
                      <button className="btn-icon btn-delete" onClick={() => removeFromCart(item.id, item.selectedVariant)} title="Remove item">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="animate-fade-in" style={{ animationDelay: ".15s" }}>
          <div className="card summary-card" style={{ position: 'sticky', top: '80px' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>{t('order_summary')}</h2>

            <div className="summary-rows">
              <div className="summary-row">
                <span>{t('subtotal')} ({items.length} {t('items') || (language === 'th' ? 'รายการ' : 'items')})</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="summary-row total-row" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '2px dashed var(--border)' }}>
                <span style={{ fontSize: '1.2rem' }}>{t('total')}</span>
                <span style={{ fontSize: '1.5rem', color: 'var(--teal)' }}>{formatPrice(total)}</span>
              </div>
            </div>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '16px' }}>
              {language === 'th' ? 'ราคาไม่รวมค่าจัดส่งและภาษีสากล' : 'Shipping and taxes calculated at checkout'}
            </p>

            <button className="btn-pay" onClick={() => navigate('/checkout')} style={{ width: '100%', padding: '16px', fontSize: '1.1rem', fontWeight: 'bold', background: 'var(--text)' }}>
              {t('checkout')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
