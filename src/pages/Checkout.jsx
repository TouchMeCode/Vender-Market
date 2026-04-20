import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useSettings, CURRENCIES } from "../context/SettingsContext";
import PromptPayQR from "../components/PromptPayQR";
import { ShieldCheck, Receipt, Truck, CreditCard, ChevronRight, CheckCircle } from "lucide-react";

export default function Checkout() {
  const { items: cart, clearCart, total: cartTotal } = useCart();
  const { t, formatPrice, currency, language } = useSettings();
  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment, 3: Success
  const [paymentMethod, setPaymentMethod] = useState("PromptPay");
  const navigate = useNavigate();
  
  const [address, setAddress] = useState({ 
    street: "", city: "", postalCode: "", country: "Thailand" 
  });
  const [taxInfo, setTaxInfo] = useState({ requested: false, name: '', taxId: '', address: '' });

  const getCartTotal = () => cartTotal;

  const currentCurrency = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];

  const calculateLogistics = () => {
    const itemsTotal = getCartTotal();
    const taxRate = address.country === "Thailand" ? 0.07 : 0.15;
    const shipping = address.country === "Thailand" ? 50 : 500;
    const tax = itemsTotal * taxRate;
    const total = itemsTotal + tax + shipping;

    return { itemsTotal, tax, shipping, total };
  };

  const logistics = calculateLogistics();

  const handlePlaceOrder = async () => {
    try {
      const token = localStorage.getItem("vendorhub_token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/orders`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          orderItems: cart.map(item => ({
            product: item.id || item._id,
            name: item.name,
            quantity: item.qty || item.quantity,
            price: item.price,
            selectedVariant: item.selectedVariant || null
          })),
          shippingAddress: {
            address: address.street,
            city: address.city,
            postalCode: address.postalCode,
            country: address.country
          },
          itemsPrice: logistics.itemsTotal,
          taxPrice: logistics.tax,
          shippingPrice: logistics.shipping,
          totalPrice: logistics.total,
          currency,
          exchangeRate: currentCurrency.rate,
          taxInvoice: {
            requested: taxInfo.requested,
            details: { name: taxInfo.name, taxId: taxInfo.taxId, address: taxInfo.address }
          },
          paymentMethod: "PromptPay"
        })
      });

      if (res.ok) {
        setStep(3);
        clearCart();
      } else {
        throw new Error("Checkout failed");
      }
    } catch (err) {
      alert("Checkout failed. Ensure you are authorized for global trade.");
    }
  };

  if (cart.length === 0 && step !== 3) {
    return (
      <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
        <h2>Your collection is currently empty.</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Explore our verified international designer catalog.</p>
        <Link to="/" className="btn btn-primary">Discover Designs</Link>
      </div>
    );
  }

  return (
    <div className="settings-container">
      <div className="settings-wrapper animate-fade-in" style={{ maxWidth: '1100px' }}>
        
        {/* Elite Progress Path */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '60px', marginBottom: '50px' }}>
          {[1, 2, 3].map(s => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ 
                width: '32px', height: '32px', borderRadius: '50%', 
                background: step >= s ? 'var(--teal)' : '#e2e8f0',
                color: 'white', display: 'flex', alignItems: 'center', 
                justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem'
              }}>
                {step > s ? <CheckCircle size={16} /> : s}
              </div>
              <span style={{ fontWeight: step === s ? 800 : 500, color: step >= s ? '#1e293b' : '#94a3b8' }}>
                {s === 1 ? 'Logistics' : s === 2 ? 'Settlement' : 'Success'}
              </span>
              {s < 3 && <ChevronRight size={16} color="#cbd5e1" />}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: step === 3 ? '1fr' : '1.5fr 1fr', gap: '50px' }}>
          
          {step === 1 && (
            <div className="card" style={{ padding: '40px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', fontSize: '1.8rem' }}>
                <Truck color="var(--teal)" /> {t('fulfillment')} Details
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="form-group">
                   <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '8px', display: 'block' }}>International Shipping Address</label>
                   <input type="text" placeholder="Street Address" className="elite-select" style={{ appearance: 'none' }} value={address.street} onChange={e => setAddress({...address, street: e.target.value})} />
                </div>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <input type="text" placeholder="City" className="elite-select" style={{ appearance: 'none' }} value={address.city} onChange={e => setAddress({...address, city: e.target.value})} />
                  <input type="text" placeholder="Postal Code" className="elite-select" style={{ appearance: 'none' }} value={address.postalCode} onChange={e => setAddress({...address, postalCode: e.target.value})} />
                </div>
                <div className="form-group">
                  <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '8px', display: 'block' }}>Destination Country</label>
                  <select className="elite-select" value={address.country} onChange={e => setAddress({...address, country: e.target.value})}>
                    <option value="Thailand">Thailand 🇹🇭</option>
                    <option value="USA">United States 🇺🇸</option>
                    <option value="UK">United Kingdom 🇬🇧</option>
                    <option value="China">China 🇨🇳</option>
                    <option value="Japan">Japan 🇯🇵</option>
                  </select>
                </div>

                <div className="divider" style={{ margin: '20px 0' }}></div>

                <label className={`settings-option ${taxInfo.requested ? 'active' : ''}`} style={{ padding: '24px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={taxInfo.requested} onChange={e => setTaxInfo({...taxInfo, requested: e.target.checked})} style={{ width: '20px', height: '20px' }} />
                  <div>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Receipt size={18} color="var(--teal)" /> {t('tax_invoice')}</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>Request mandatory tax documentation for this order.</p>
                  </div>
                </label>

                {taxInfo.requested && (
                  <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '24px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                    <input type="text" placeholder="Legal Entity / Full Name" className="elite-select" style={{ appearance: 'none', background: 'white' }} value={taxInfo.name} onChange={e => setTaxInfo({...taxInfo, name: e.target.value})} />
                    <input type="text" placeholder="Tax Registration ID" className="elite-select" style={{ appearance: 'none', background: 'white' }} value={taxInfo.taxId} onChange={e => setTaxInfo({...taxInfo, taxId: e.target.value})} />
                    <textarea placeholder="Registered Fiscal Address" className="elite-select" style={{ appearance: 'none', height: '100px', background: 'white' }} value={taxInfo.address} onChange={e => setTaxInfo({...taxInfo, address: e.target.value})}></textarea>
                  </div>
                )}
                
                <button className="btn btn-primary" style={{ marginTop: '20px', height: '60px', fontSize: '1.1rem' }} onClick={() => setStep(2)}>
                  Proceed to Global Settlement
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="card" style={{ padding: '40px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', fontSize: '1.8rem' }}>
                <CreditCard color="var(--teal)" /> {t('checkout')}
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Secure international settlement via PromptPay Dynamic QR Engine.</p>
              
              <PromptPayQR amount={logistics.total} />

              <div style={{ marginTop: '40px', textAlign: 'center' }}>
                <button className="btn btn-primary" style={{ width: '100%', height: '60px' }} onClick={handlePlaceOrder}>
                   Confirm Payment & Place Order
                </button>
                <button className="btn btn-secondary" style={{ marginTop: '16px', border: 'none', background: 'none', color: '#64748b' }} onClick={() => setStep(1)}>
                  Return to Logistics Step
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div style={{ 
                width: '100px', height: '100px', borderRadius: '50%', background: '#dcfce7', 
                color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 32px', boxShadow: '0 10px 20px rgba(21, 128, 61, 0.1)'
              }}>
                <ShieldCheck size={50} />
              </div>
              <h1 style={{ fontWeight: 900, fontSize: '2.5rem', marginBottom: '16px' }}>Order Deployed!</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto 40px' }}>
                Your order is currently moving through our global fulfillment network. Check your dashboard for tracking updates and tax documents.
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                <Link to="/my-orders" className="btn btn-primary" style={{ padding: '15px 32px' }}>Track My Shipment</Link>
                <Link to="/" className="btn btn-secondary" style={{ padding: '15px 32px' }}>Continue Discovering</Link>
              </div>
            </div>
          )}

          {step !== 3 && (
            <aside>
              <div style={{ background: '#f8fafc', padding: '32px', borderRadius: '24px', border: '1px solid #e2e8f0', position: 'sticky', top: '100px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  💳 {t('payment_method') || 'Secure Payment'}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {['PromptPay', 'EliteWallet', 'CreditCard', 'CashOnDelivery'].map((method) => (
                    <label 
                      key={method}
                      style={{ 
                        padding: '16px', 
                        borderRadius: '12px', 
                        border: paymentMethod === method ? '2px solid var(--teal)' : '1px solid #e2e8f0',
                        background: paymentMethod === method ? 'var(--teal-light)' : 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <input 
                        type="radio" 
                        name="payment" 
                        checked={paymentMethod === method}
                        onChange={() => setPaymentMethod(method)}
                        style={{ accentColor: 'var(--teal)' }}
                      />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                              {method === 'EliteWallet' ? 'Vender Elite Wallet' : method}
                              {method === 'EliteWallet' && <span style={{ marginLeft: '8px', background: 'var(--teal)', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.65rem' }}>FAST</span>}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {method === 'EliteWallet' ? 'Pay instantly using store credit' : 'Standard secure gateway'}
                          </span>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="divider" style={{ margin: '20px 0', borderTop: '2px dashed #cbd5e1' }}></div>
                <h3 style={{ marginBottom: '24px', fontWeight: 800 }}>Order Summary</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {cart.map(item => (
                    <div key={item.id + JSON.stringify(item.selectedVariant)} style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                        <span style={{ color: '#475569', fontWeight: 700 }}>{item.name} x{item.qty || item.quantity}</span>
                        <span style={{ fontWeight: 600 }}>{formatPrice(item.price * (item.qty || item.quantity))}</span>
                      </div>
                      {item.selectedVariant && (
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {Object.entries(item.selectedVariant).map(([k, v]) => (
                            <span key={k} style={{ fontSize: '0.65rem', color: '#94a3b8' }}>{k}: {v}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="divider" style={{ margin: '8px 0', borderTop: '2px dashed #cbd5e1' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b' }}>
                    <span>Subtotal</span>
                    <span>{formatPrice(logistics.itemsTotal)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b' }}>
                    <span>Global Tax ({address.country === "Thailand" ? '7%' : '15%'})</span>
                    <span>{formatPrice(logistics.tax)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b' }}>
                    <span>International Logistics</span>
                    <span>{formatPrice(logistics.shipping)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
                    <span style={{ fontWeight: 800, fontSize: '1.2rem' }}>{t('total')}</span>
                    <span style={{ fontWeight: 900, fontSize: '1.2rem', color: 'var(--teal)' }}>{formatPrice(logistics.total)}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', textAlign: 'center', marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <ShieldCheck size={14} /> End-to-End Secure Transaction
                  </div>
                </div>
              </div>
            </aside>
          )}

        </div>
      </div>
    </div>
  );
}
