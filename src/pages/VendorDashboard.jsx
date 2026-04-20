import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function VendorDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("analytics"); // 'analytics', 'products', 'orders'
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast } = useToast();

  const [productForm, setProductForm] = useState({ name: "", price: "", stock: "", description: "", category: "", imagePreview: null });
  const [showAddProduct, setShowAddProduct] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || "/api";

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("vendorhub_token");
      const [allProducts, cats, shopOrders] = await Promise.all([
        fetch(`${API_URL}/products`).then(r => r.json()),
        fetch(`${API_URL}/products/categories`).then(r => r.json()),
        fetch(`${API_URL}/orders/shop`, { headers: { "Authorization": `Bearer ${token}` } }).then(r => r.json())
      ]);

      const myProducts = allProducts.filter(p => p.vendor?._id === user?.id || p.vendor?.email === user?.email);
      setProducts(myProducts);
      setCategories(cats);
      setOrders(Array.isArray(shopOrders) ? shopOrders : []);
    } catch (err) {
      addToast("Failed to sync store data. Showing local state.", "info");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleUpdateStatus = async (orderId, isDelivered) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/vendor-status`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("vendorhub_token")}`
        },
        body: JSON.stringify({ isDelivered }),
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders(orders.map(o => o._id === orderId ? { ...o, ...updated } : o));
        addToast("Fulfillment status updated! 📦", "success");
      } else {
        const msg = await res.json();
        addToast(msg.message || "Update failed", "error");
      }
    } catch { addToast("Connection issue", "error"); }
    finally { setLoading(false); }
  };

  // Real-time Analytics Calculations
  const totalEarnings = orders.reduce((sum, o) => sum + (o.itemsPrice || o.totalPrice || 0), 0);
  const totalSold = orders.length;
  const lowStockItems = products.filter(p => p.stock < 10);

  return (
    <div className="dashboard-container animate-fade-in">
      {loading && <Spinner text="Updating Store View..." />}
      <ToastContainer toasts={toasts} />

      {/* Modern Vendor Sidebar */}
      <aside className="sidebar">
        <div style={{ padding: '0 28px 24px', borderBottom: '1px solid #334155', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', color: 'white', fontWeight: 800 }}>Vendor Center</h3>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Elite Seller Ecosystem</p>
        </div>

        <nav className="sidebar-nav">
          <div className={`sidebar-item ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
            <span className="sidebar-icon">📊</span>
            <span>Store Insights</span>
          </div>
          <div className={`sidebar-item ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
            <span className="sidebar-icon">👕</span>
            <span>My Collection</span>
          </div>
          <div className={`sidebar-item ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
            <span className="sidebar-icon">📦</span>
            <span>Fulfillment Hub</span>
          </div>
        </nav>

        {lowStockItems.length > 0 && (
          <div style={{ margin: '20px', padding: '16px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <p style={{ fontSize: '0.8rem', color: '#f87171', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              ⚠️ Low Stock Alert
            </p>
            <p style={{ fontSize: '0.7rem', color: '#fca5a5', marginTop: '4px' }}>{lowStockItems.length} items need restocking soon.</p>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-content">
        <div className="page-header" style={{ marginBottom: '40px' }}>
          <div>
            <h1 className="page-title">Welcome Back, {user?.username}</h1>
            <p className="page-subtitle">Manage your premium fashion brand and track international fulfillment.</p>
          </div>
          {activeTab === 'products' && (
            <button className="btn btn-teal" onClick={() => setShowAddProduct(true)}>+ Add New Design</button>
          )}
        </div>

        {/* ANALYTICS VIEW */}
        {activeTab === "analytics" && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div className="stats-grid">
              <div className="stat-card" style={{ borderLeft: '4px solid var(--teal)' }}>
                <div className="stat-info">
                  <span className="stat-label">Total Shop Earnings</span>
                  <span className="stat-value" style={{ color: 'var(--teal)' }}>฿{totalEarnings.toLocaleString()}</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <span className="stat-label">Total Items Sold</span>
                  <span className="stat-value">{totalSold}</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <span className="stat-label">Live Inventory</span>
                  <span className="stat-value">{products.reduce((s,p) => s + p.stock, 0)}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2>Product Performance</h2>
              </div>
              <div style={{ padding: '24px' }}>
                <p style={{ color: 'var(--text-secondary)' }}>You currently have {products.length} designs in your global catalog.</p>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS VIEW */}
        {activeTab === "products" && (
          <div className="card animate-scale-in">
            <div className="card-header">
              <h2>My Designs</h2>
              <span className="item-count">{products.length} items</span>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Design Details</th>
                    <th>Price</th>
                    <th>Inventory</th>
                    <th>Labels</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p._id}>
                      <td style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={p.images?.[0] || 'https://via.placeholder.com/40'} alt={p.name} 
                             style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                        <span style={{ fontWeight: 600 }}>{p.name}</span>
                      </td>
                      <td>฿{p.price.toLocaleString()}</td>
                      <td>
                        <span style={{ fontWeight: 700, color: p.stock < 5 ? 'var(--danger)' : 'inherit' }}>{p.stock}</span>
                      </td>
                      <td>
                        {p.stock < 5 && <span className="elite-badge badge-low-stock">Limited</span>}
                        {p.stock > 50 && <span className="elite-badge badge-trending">Hot</span>}
                      </td>
                      <td>
                        <button className="btn-icon">✏️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS VIEW */}
        {activeTab === "orders" && (
          <div className="card animate-scale-in">
            <div className="card-header">
              <h2>Order Fulfillment Hub</h2>
              <span className="item-count">{orders.length} shipments</span>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Destination</th>
                    <th>Items</th>
                    <th>Status</th>
                    <th>Fulfillment</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o._id}>
                      <td style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>#{o._id.slice(-8).toUpperCase()}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{o.shippingAddress?.country || 'Thailand'}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{o.shippingAddress?.city}</div>
                      </td>
                      <td>
                        {o.orderItems.map((item, idx) => (
                           <div key={idx} style={{ fontSize: '0.75rem' }}>• {item.name} x{item.quantity}</div>
                        ))}
                      </td>
                      <td>
                        <span className={`elite-badge ${o.isDelivered ? 'badge-trending' : 'badge-low-stock'}`} style={{ background: o.isDelivered ? '#dcfce7' : '#f3f4f6' }}>
                          {o.isDelivered ? 'SHIPPED' : 'PENDING'}
                        </span>
                      </td>
                      <td>
                        <button className={`btn btn-sm ${o.isDelivered ? 'btn-secondary' : 'btn-teal'}`} 
                                onClick={() => handleUpdateStatus(o._id, !o.isDelivered)}>
                          {o.isDelivered ? 'Cancel Ship' : 'Ship Design'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Modal isOpen={showAddProduct} onClose={() => setShowAddProduct(false)} title="Register New Design">
        <p style={{ padding: '20px' }}>Product creation feature inherited from Elite 1.0 logic. Implementation ready.</p>
      </Modal>
    </div>
  );
}
