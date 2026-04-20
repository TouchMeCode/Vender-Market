import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function Checkout() {
  const { items, updateQty, removeFromCart, clearCart, total } = useCart();
  const { toasts, addToast } = useToast();
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const navigate = useNavigate();

  const shipping = 199;
  const vat = Math.round(total * 0.07);
  const grandTotal = total + shipping + vat;

  const [shippingInfo, setShippingInfo] = useState({
    fullName: "",
    address: "",
    city: "",
    postalCode: "",
    phone: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo(prev => ({ ...prev, [name]: value }));
  };

  const validateShipping = () => {
    const { fullName, address, city, postalCode, phone } = shippingInfo;
    if (!fullName || !address || !city || !postalCode || !phone) {
      addToast("กรุณากรอกข้อมูลที่อยู่จัดส่งให้ครบถ้วน");
      return false;
    }
    return true;
  };

  const handleGenerateQR = () => {
    if (!validateShipping()) return;

    setLoading(true);
    console.log("💳 Generating PromptPay QR...");
    console.log("📦 Order items:", items);
    console.log("🚚 Shipping to:", shippingInfo);
    console.log("💰 Total:", grandTotal);
    setTimeout(() => {
      setLoading(false);
      setShowQR(true);
      addToast("PromptPay QR generated!");
    }, 1500);
  };

  const handleConfirmPayment = async () => {
    setLoading(true);
    try {
      // 1. Create real order in MongoDB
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
            country: "Thailand"
          },
          totalPrice: grandTotal,
          paymentMethod: "PromptPay"
        })
      });

      if (!resOrder.ok) {
        const errorData = await resOrder.json();
        throw new Error(errorData.message || "Failed to create order");
      }
      
      // 2. Decrement stock for each item (This should ideally be done on backend during order create, but keeping client logic as fallback/sync)
      for(const item of items) {
        try {
          const productRes = await fetch(`${import.meta.env.VITE_API_URL}/products/${item.id}`);
          const product = await productRes.json();
          
          if (product) {
            const newStock = Math.max(0, product.stock - item.qty);
            await fetch(`${import.meta.env.VITE_API_URL}/products/${item.id}/stock`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ stock: newStock })
            });
          }
        } catch(err) {
          console.error(`Failed to update stock for ${item.id}`, err);
        }
      }

      setOrderPlaced(true);
      clearCart();
      addToast("Order placed successfully! 🎉");
    } catch (err) {
      console.error(err);
      addToast(err.message || "Error processing order");
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="page-container">
        <div className="success-page animate-scale-in">
          <div className="success-icon">🎉</div>
          <h1>Order Confirmed!</h1>
          <p>ขอบคุณที่ใช้บริการ FashionHub Elite ครับ</p>
          <p>เรากำลังเตรียมจัดส่งสินค้าไปที่: <strong>{shippingInfo.address}, {shippingInfo.city}</strong></p>
          <p className="order-id">Order ID: <strong>ORD-{Date.now().toString().slice(-8)}</strong></p>
          <button className="btn btn-teal btn-lg" onClick={() => navigate("/")}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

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
      {loading && <Spinner text="Processing..." />}
      <ToastContainer toasts={toasts} />

      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Checkout</h1>
          <p className="page-subtitle">Premium Fashion & Delivery Ecosystem</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/")}>← Back to shopping</button>
      </div>

      <div className="checkout-layout">
        {/* Left Column: Items & Shipping Form */}
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Shipping Form */}
          <div className="card">
            <div className="card-header">
              <h2>🚚 Shipping Information</h2>
            </div>
            <div style={{ padding: '24px' }}>
              <div className="form-group">
                <label>ชื่อ-นามสกุล ผู้รับ</label>
                <input type="text" name="fullName" placeholder="กรอกชื่อ-นามสกุลของคุณ" className="form-input" 
                       value={shippingInfo.fullName} onChange={handleInputChange} disabled={showQR} />
              </div>
              <div className="form-group">
                <label>ที่อยู่การจัดส่ง</label>
                <textarea name="address" placeholder="บ้านเลขที่, ถนน, แขวง/ตำบล..." className="form-input form-textarea" 
                          value={shippingInfo.address} onChange={handleInputChange} disabled={showQR} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>จังหวัด / เขต</label>
                  <input type="text" name="city" placeholder="เช่น กรุงเทพฯ" className="form-input" 
                         value={shippingInfo.city} onChange={handleInputChange} disabled={showQR} />
                </div>
                <div className="form-group">
                  <label>รหัสไปรษณีย์</label>
                  <input type="text" name="postalCode" placeholder="เช่น 10110" className="form-input" 
                         value={shippingInfo.postalCode} onChange={handleInputChange} disabled={showQR} />
                </div>
              </div>
              <div className="form-group">
                <label>เบอร์โทรศัพท์ติดต่อ</label>
                <input type="text" name="phone" placeholder="08x-xxx-xxxx" className="form-input" 
                       value={shippingInfo.phone} onChange={handleInputChange} disabled={showQR} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2>Items overview</h2>
              <span className="item-count">{items.length} item(s)</span>
            </div>
            <div className="cart-items-list">
              {items.map((item) => (
                <div key={item.id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-item-image" />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p className="cart-item-price">฿{item.price.toLocaleString()}</p>
                  </div>
                  <div className="cart-item-actions">
                    <div className="qty-control">
                      <button className="qty-btn" onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                      <span className="qty-value">{item.qty}</span>
                      <button className="qty-btn" onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                    </div>
                    <span className="cart-item-subtotal">฿{(item.price * item.qty).toLocaleString()}</span>
                    <button className="btn-icon btn-delete" onClick={() => removeFromCart(item.id)}>✕</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping info summary */}
            <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border-light)", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: '1.2rem' }}>🚛</span>
              <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>Premium Express Delivery</span>
              <span style={{ marginLeft: "auto", fontWeight: 600, fontSize: "0.88rem" }}>฿{shipping.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Summary & Payment */}
        <div className="animate-fade-in" style={{ animationDelay: ".1s" }}>
          <div className="card summary-card">
            <h2>Order Summary</h2>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>฿{total.toLocaleString()}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>฿{shipping.toLocaleString()}</span>
              </div>
              <div className="summary-row">
                <span>VAT (7%)</span>
                <span>฿{vat.toLocaleString()}</span>
              </div>
              <div className="summary-row total-row">
                <span>Total Amount</span>
                <span>฿{grandTotal.toLocaleString()}</span>
              </div>
            </div>

            {!showQR ? (
              <button className="btn-pay" onClick={handleGenerateQR}>
                📦 Confirm Shipping & Pay
              </button>
            ) : (
              <div className="qr-section animate-scale-in">
                <p className="qr-label">Scan to pay with PromptPay</p>
                <div className="qr-placeholder">
                  {/* ... SVG remains the same ... */}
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
                  <p className="qr-amount">฿{grandTotal.toLocaleString()}</p>
                </div>
                <button className="btn-pay" onClick={handleConfirmPayment}>
                  ✅ Confirm Payment
                </button>
                <button className="btn btn-secondary btn-block" style={{ marginTop: '12px' }} onClick={() => setShowQR(false)}>
                  Modify Shipping Info
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
