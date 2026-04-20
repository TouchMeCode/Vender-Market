import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

const COUNTRY_LOGISTICS = {
  Thailand: { taxRate: 0.07, shipping: 199, currency: "฿" },
  USA: { taxRate: 0.10, shipping: 850, currency: "฿" },
  UnitedKingdom: { taxRate: 0.20, shipping: 950, currency: "฿" },
  Japan: { taxRate: 0.08, shipping: 650, currency: "฿" },
  Singapore: { taxRate: 0.09, shipping: 350, currency: "฿" },
  Germany: { taxRate: 0.19, shipping: 950, currency: "฿" },
};

export default function Checkout() {
  const { items, updateQty, removeFromCart, clearCart, total } = useCart();
  const { toasts, addToast } = useToast();
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const navigate = useNavigate();

  const [shippingInfo, setShippingInfo] = useState({
    fullName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Thailand",
    phone: ""
  });

  // Calculate logistics based on country
  const countryData = COUNTRY_LOGISTICS[shippingInfo.country] || COUNTRY_LOGISTICS.Thailand;
  const shippingCharge = countryData.shipping;
  const vatAmount = Math.round(total * countryData.taxRate);
  const grandTotal = total + shippingCharge + vatAmount;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo(prev => ({ ...prev, [name]: value }));
  };

  const validateShipping = () => {
    const { fullName, address, city, postalCode, phone } = shippingInfo;
    if (!fullName || !address || !city || !postalCode || !phone) {
      addToast("กรุณากรอกข้อมูลที่อยู่จัดส่งให้ครบถ้วน", "error");
      return false;
    }
    return true;
  };

  const handleGenerateQR = () => {
    if (!validateShipping()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowQR(true);
      addToast("Order and Logistics verified!", "success");
    }, 1200);
  };

  const handleConfirmPayment = async () => {
    setLoading(true);
    try {
      const resOrder = await fetch(`${import.meta.env.VITE_API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("vendorhub_token")}`
        },
        body: JSON.stringify({
          orderItems: items.map(item => ({
            product: item.id,
            name: item.name,
            quantity: item.qty,
            price: item.price
          })),
          shippingAddress: {
            address: shippingInfo.address,
            city: shippingInfo.city,
            postalCode: shippingInfo.postalCode,
            country: shippingInfo.country
          },
          itemsPrice: total,
          taxPrice: vatAmount,
          shippingPrice: shippingCharge,
          totalPrice: grandTotal,
          paymentMethod: "PromptPay"
        })
      });

      if (!resOrder.ok) {
        const errorData = await resOrder.json();
        throw new Error(errorData.message || "Failed to create order");
      }
      
      setOrderPlaced(true);
      clearCart();
      addToast("Global Order placed successfully! 🎉");
    } catch (err) {
      console.error(err);
      addToast(err.message || "Error processing order", "error");
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="page-container">
        <div className="success-page animate-scale-in" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div className="success-icon" style={{ fontSize: '5rem', marginBottom: '20px' }}>🌍✈️</div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '10px' }}>International Order Confirmed!</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '30px' }}>ขอบคุณที่ใช้บริการ FashionHub Elite ระบบกำลังนำพัสดุของคุณข้ามพรมแดนปลายทาง <strong>{shippingInfo.country}</strong></p>
          
          <div className="card" style={{ maxWidth: '500px', margin: '0 auto 40px', padding: '24px', textAlign: 'left' }}>
            <h3 style={{ marginBottom: '16px' }}>Order Logistics Summary</h3>
            <div className="logistics-summary">
              <div className="logistics-row">
                <span>Shipping to</span>
                <span style={{ fontWeight: 700 }}>{shippingInfo.country}</span>
              </div>
              <div className="logistics-row">
                <span>Estimated Arrival</span>
                <span>{shippingInfo.country === 'Thailand' ? '2-3 Days' : '7-12 Days (Express)'}</span>
              </div>
            </div>
          </div>

          <button className="btn btn-teal btn-lg" onClick={() => navigate("/")}>
            Back to Global Collections
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page-container">
        <div className="empty-state animate-fade-in" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <span className="empty-icon" style={{ fontSize: '4rem' }}>🛒</span>
          <h3 style={{ margin: '20px 0' }}>Your cart is empty</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>Add some premium designs to your international shipment</p>
          <button className="btn btn-teal" onClick={() => navigate("/")}>
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {loading && <Spinner text="Calculating Logistics..." />}
      <ToastContainer toasts={toasts} />

      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Global Checkout</h1>
          <p className="page-subtitle">Premium International Fulfillment Engine</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/")}>← Modify Items</button>
      </div>

      <div className="checkout-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '32px' }}>
        {/* Left Column */}
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Shipping Form */}
          <div className="card">
            <div className="card-header">
              <h2>🚛 Delivery Destination</h2>
            </div>
            <div style={{ padding: '24px' }}>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label style={{ fontWeight: 600 }}>Destination Country</label>
                <select name="country" className="form-input" value={shippingInfo.country} onChange={handleInputChange} disabled={showQR}
                        style={{ borderLeft: '4px solid var(--teal)', fontWeight: 700 }}>
                  {Object.keys(COUNTRY_LOGISTICS).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                  {shippingInfo.country === 'Thailand' ? 'Domestic Shipping: Fast & Reliable' : 'International Express: Global Customs Handling Included'}
                </p>
              </div>

              <div className="form-group">
                <label>Receiver Name</label>
                <input type="text" name="fullName" placeholder="Full name of recipient" className="form-input" 
                       value={shippingInfo.fullName} onChange={handleInputChange} disabled={showQR} />
              </div>
              
              <div className="form-group">
                <label>Street Address</label>
                <textarea name="address" placeholder="House no, Street, Sub-district..." className="form-input form-textarea" 
                          value={shippingInfo.address} onChange={handleInputChange} disabled={showQR} />
              </div>
              
              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>City / Province</label>
                  <input type="text" name="city" placeholder="e.g. Bangkok" className="form-input" 
                         value={shippingInfo.city} onChange={handleInputChange} disabled={showQR} />
                </div>
                <div className="form-group">
                  <label>Postal Code</label>
                  <input type="text" name="postalCode" placeholder="ZIP Code" className="form-input" 
                         value={shippingInfo.postalCode} onChange={handleInputChange} disabled={showQR} />
                </div>
              </div>

              <div className="form-group">
                <label>Contact Phone</label>
                <input type="text" name="phone" placeholder="+xxx xxx xxxx" className="form-input" 
                       value={shippingInfo.phone} onChange={handleInputChange} disabled={showQR} />
              </div>
            </div>
          </div>

          {/* Cart View */}
          <div className="card">
            <div className="card-header">
              <h2>Shipment Overview</h2>
              <span className="item-count">{items.length} item(s)</span>
            </div>
            <div className="cart-items-list">
              {items.map((item) => (
                <div key={item.id} className="cart-item" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid var(--border-light)' }}>
                  <img src={item.image} alt={item.name} className="cart-item-image" style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                  <div className="cart-item-info" style={{ flex: 1 }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{item.name}</h4>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>฿{item.price.toLocaleString()} x {item.qty}</p>
                  </div>
                  <div style={{ fontWeight: 700 }}>฿{(item.price * item.qty).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="animate-fade-in" style={{ animationDelay: ".1s" }}>
          <div className="card summary-card" style={{ position: 'sticky', top: '90px' }}>
            <div style={{ padding: '24px' }}>
              <h2 style={{ marginBottom: '24px' }}>Logistics Summary</h2>

              <div className="logistics-summary">
                <div className="logistics-row">
                  <span>Subtotal</span>
                  <span>฿{total.toLocaleString()}</span>
                </div>
                <div className="logistics-row">
                  <span>Shipping ({shippingInfo.country})</span>
                  <span>฿{shippingCharge.toLocaleString()}</span>
                </div>
                <div className="logistics-row">
                  <span>Import Tax / VAT ({(countryData.taxRate * 100).toFixed(0)}%)</span>
                  <span>฿{vatAmount.toLocaleString()}</span>
                </div>
                <div className="logistics-total">
                  <span>Grand Total</span>
                  <span>฿{grandTotal.toLocaleString()}</span>
                </div>
              </div>

              {!showQR ? (
                <button className="btn btn-teal btn-block btn-lg" style={{ marginTop: '24px' }} onClick={handleGenerateQR}>
                  Proceed to Payment
                </button>
              ) : (
                <div className="qr-section animate-scale-in" style={{ marginTop: '24px', textAlign: 'center' }}>
                  <p style={{ fontWeight: 700, marginBottom: '16px' }}>Pay Securely via PromptPay</p>
                  <div className="qr-placeholder" style={{ background: 'white', padding: '16px', borderRadius: '12px', display: 'inline-block', border: '2px solid var(--border)' }}>
                    <svg viewBox="0 0 200 200" width="160" height="160">
                      <rect width="200" height="200" fill="white"/>
                      {[...Array(10)].map((_, r) =>
                        [...Array(10)].map((_, c) => (
                          <rect
                            key={`${r}-${c}`}
                            x={r * 20}
                            y={c * 20}
                            width="18"
                            height="18"
                            fill={(r + c) % 3 === 0 || (r < 3 && c < 3) || (r > 6 && c < 3) || (r < 3 && c > 6) ? "#1e293b" : "#e2e8f0"}
                            rx="2"
                          />
                        ))
                      )}
                    </svg>
                    <p style={{ marginTop: '12px', fontWeight: 800, fontSize: '1.2rem', color: 'var(--teal)' }}>฿{grandTotal.toLocaleString()}</p>
                  </div>
                  
                  <button className="btn btn-teal btn-block btn-lg" style={{ marginTop: '20px' }} onClick={handleConfirmPayment}>
                    ✅ Confirm Global Payment
                  </button>
                  <button className="btn btn-secondary btn-block" style={{ marginTop: '12px' }} onClick={() => setShowQR(false)}>
                    Modify Address
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
