import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

export default function MyOrders() {
  const { user } = useAuth();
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
        if (Array.isArray(data)) {
          setOrders(data);
        }
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, navigate, API_URL]);

  if (loading) return <Spinner text="กำลังโหลดประวัติการสั่งซื้อ..." />;

  return (
    <div className="page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">รายการสั่งซื้อของฉัน</h1>
          <p className="page-subtitle">ติดตามสถานะการจัดส่งสินค้าแฟชั่นของคุณ</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/")}>← กลับไปช้อปปิ้ง</button>
      </div>

      <div className="orders-container animate-fade-in">
        {orders.length === 0 ? (
          <div className="empty-state card">
            <span style={{ fontSize: '3rem' }}>🛍️</span>
            <h3>คุณยังไม่มีรายการสั่งซื้อ</h3>
            <p>เริ่มช้อปสินค้าแฟชั่นที่ถูกใจได้เลย</p>
            <button className="btn btn-teal" onClick={() => navigate("/")}>ไปดูสินค้า</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map((order) => (
              <div key={order._id} className="card order-card hover-lift">
                <div className="order-card-header" style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid var(--border-light)' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>หมายเลขคำสั่งซื้อ: </span>
                    <span style={{ fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      สั่งซื้อเมื่อ: {new Date(order.createdAt).toLocaleDateString('th-TH')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="status-badge" style={{ backgroundColor: order.isDelivered ? '#dcfce7' : '#fef9c3', color: order.isDelivered ? '#166534' : '#854d0e' }}>
                      {order.isDelivered ? "ส่งสำเร็จ" : "กำลังดำเนินการ"}
                    </span>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--teal)', marginTop: '4px' }}>
                      ฿{order.totalPrice?.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="order-items-list" style={{ padding: '16px 0' }}>
                  {order.orderItems.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span>{item.name} x{item.quantity}</span>
                      <span style={{ fontWeight: 500 }}>฿{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="order-footer" style={{ paddingTop: '16px', borderTop: '1px dashed var(--border-light)', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span>📍</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      จัดส่งไปที่: {order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      className="btn btn-sm btn-secondary" 
                      onClick={() => navigate(`/track/${order._id}`)}
                    >
                      🚚 ติดตามสถานะ
                    </button>
                    <button 
                      className="btn btn-sm btn-danger" 
                      style={{ border: '1px solid #fee2e2' }}
                      onClick={async () => {
                        const reason = window.prompt("ระบุเหตุผลในการร้องเรียน (เช่น สินค้าไม่ตรงปก, ชำรุด):");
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
                              initialMessage: `ลูกค้าเปิดข้อพิพาท: ${reason}`
                            })
                          });
                          const newDispute = await res.json();
                          if (res.ok) {
                            navigate(`/support/dispute/${newDispute._id}`);
                          } else {
                            alert(newDispute.message || "เกิดข้อผิดพลาด");
                          }
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                    >
                      🆘 ต้องการความช่วยเหลือ?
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
