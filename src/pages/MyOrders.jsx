import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import Spinner from "../components/Spinner";

export default function MyOrders() {
  const { user } = useAuth();
  const { t, formatPrice, language } = useSettings();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    if (!user) {
        navigate("/login");
        return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/orders/my`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("vendorhub_token")}`
          }
        });
        const data = await res.json();
        // Handle both raw array (old) and { data: [...] } (Elite 2.0)
        const rawOrders = data.data || (Array.isArray(data) ? data : []);
        setOrders(rawOrders);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, navigate, API_URL]);

  const handleConfirmReceipt = async (orderId) => {
    if (!window.confirm(t('confirm_receipt_prompt') || "ยืนยันว่าคุณได้รับสินค้าแล้ว?")) return;
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/receive`, {
        method: 'PATCH',
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("vendorhub_token")}`
        }
      });
      if (res.ok) {
        alert(t('confirm_success') || "สำเร็จ!");
        setOrders(orders.map(o => o._id === orderId ? { ...o, isReceived: true } : o));
      } else {
        const data = await res.json();
        alert(data.message || "เกิดข้อผิดพลาด");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <Spinner text={t('loading')} />;

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">{t('hub_orders')}</h1>
          <p className="page-subtitle">{t('hub_orders_desc')}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/")}>← {t('back_to_home')}</button>
      </div>

      <div className="orders-container animate-fade-in">
        {orders.length === 0 ? (
          <div className="empty-state card">
            <span style={{ fontSize: '3rem' }}>🛍️</span>
            <h3>{t('no_orders_yet') || "No orders yet"}</h3>
            <p>{t('start_shopping_desc') || "Start exploring our collection today."}</p>
            <button className="btn btn-teal" onClick={() => navigate("/")}>{t('discover_designs')}</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map((order) => (
              <div key={order._id} className="card order-card hover-lift">
                <div className="order-card-header" style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid var(--border-light)' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('ref')}: </span>
                    <span style={{ fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {t('date') || 'Date'}: {new Date(order.createdAt).toLocaleDateString(language === 'th' ? 'th-TH' : 'en-US')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="status-badge" style={{ backgroundColor: order.isReceived ? '#dcfce7' : (order.isDelivered ? '#e0f2fe' : '#fef9c3'), color: order.isReceived ? '#166534' : (order.isDelivered ? '#075985' : '#854d0e') }}>
                      {order.isReceived ? t('received_status') : (order.isDelivered ? t('shipped') : t('awaiting'))}
                    </span>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--teal)', marginTop: '4px' }}>
                      {formatPrice(order.totalPrice)}
                    </div>
                  </div>
                </div>

                <div className="order-items-list" style={{ padding: '16px 0' }}>
                  {order.orderItems.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>{item.name} x{item.quantity}</span>
                      <span style={{ fontWeight: 500 }}>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="order-footer" style={{ paddingTop: '16px', borderTop: '1px dashed var(--border-light)', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span>📍</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {t('recipient')}: {order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {order.isDelivered && !order.isReceived && (
                      <button 
                        className="btn btn-sm btn-primary" 
                        style={{ padding: '0 15px' }}
                        onClick={() => handleConfirmReceipt(order._id)}
                      >
                         ✅ {t('confirm_receipt')}
                      </button>
                    )}
                    <button 
                      className="btn btn-sm btn-secondary" 
                      onClick={() => navigate(`/track/${order._id}`)}
                    >
                      🚚 {t('track')}
                    </button>
                    <button 
                      className="btn btn-sm btn-danger" 
                      style={{ border: '1px solid #fee2e2' }}
                      onClick={async () => {
                        const reason = window.prompt(t('dispute_reason_prompt') || "Enter reason for dispute:");
                        if (!reason) return;
                        
                        try {
                          const res = await fetch(`${API_URL}/disputes`, {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Bearer ${localStorage.getItem("vendorhub_token")}`
                            },
                            body: JSON.stringify({
                              orderId: order._id,
                              reason,
                              initialMessage: `Elite Dispute Opened: ${reason}`
                            })
                          });
                          const newDispute = await res.json();
                          if (res.ok) {
                            navigate(`/support/dispute/${newDispute._id}`);
                          } else {
                            alert(newDispute.message || "Error opening dispute");
                          }
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                    >
                      🆘 {t('request_refund').split(' ')[0]}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
