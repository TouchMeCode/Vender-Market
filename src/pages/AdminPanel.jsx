import React, { useState, useEffect } from "react";
import { useSettings } from "../context/SettingsContext";
import pusher from "../pusher";
import { 
  BarChart3, Users, Package, ShoppingCart, 
  ChevronLeft, ChevronRight, CheckCircle, Clock,
  Globe, ShieldCheck, DollarSign, TrendingUp,
  AlertCircle, Activity
} from "lucide-react";

export default function AdminPanel() {
  const { t, formatPrice, language } = useSettings();
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("analytics");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();

    // [Elite Phase F] Subscribe to Pusher Channels
    const ordersChannel = pusher.subscribe('orders');
    const disputesChannel = pusher.subscribe('disputes');

    ordersChannel.bind('new_order', (data) => {
      console.log("Real-time order received via Pusher:", data);
      fetchData();
    });

    ordersChannel.bind('order_update', () => fetchData());
    disputesChannel.bind('dispute_update', () => fetchData());

    return () => {
      ordersChannel.unbind_all();
      ordersChannel.unsubscribe();
      disputesChannel.unbind_all();
      disputesChannel.unsubscribe();
    };
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("vendorhub_token");
      const headers = { Authorization: `Bearer ${token}` };
      
      const [ordersRes, usersRes, productsRes, disputeRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/orders`, { headers }).then(r => r.json()),
        fetch(`${import.meta.env.VITE_API_URL}/users`, { headers }).then(r => r.json()),
        fetch(`${import.meta.env.VITE_API_URL}/products`).then(r => r.json()),
        fetch(`${import.meta.env.VITE_API_URL}/disputes`, { headers }).then(r => r.json())
      ]);
      
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      setUsers(Array.isArray(usersRes) ? usersRes : []);
      setProducts(Array.isArray(productsRes) ? productsRes : []);
      setDisputes(Array.isArray(disputeRes) ? disputeRes : []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const calculateAnalytics = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const firstDayMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayYear = new Date(now.getFullYear(), 0, 1);

    const paidOrders = orders.filter(o => o.isPaid);
    
    const daily = paidOrders
      .filter(o => new Date(o.paidAt) >= today)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const monthly = paidOrders
      .filter(o => new Date(o.paidAt) >= firstDayMonth)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const yearly = paidOrders
      .filter(o => new Date(o.paidAt) >= firstDayYear)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const totalGTV = paidOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    const totalTax = paidOrders.reduce((sum, o) => sum + (o.taxPrice || 0), 0);

    return { daily, monthly, yearly, totalGTV, totalTax };
  };

  const handleToggleVerification = async (userId, currentState) => {
      try {
          const token = localStorage.getItem("vendorhub_token");
          const res = await fetch(`${import.meta.env.VITE_API_URL}/users/${userId}/verify`, {
              method: 'PATCH',
              headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}` 
              },
              body: JSON.stringify({ isVerified: !currentState })
          });
          
          if (res.ok) {
              fetchData();
          } else {
              const data = await res.json();
              alert(data.message || "Action failed");
          }
      } catch (err) {
          console.error("Verification toggle failed:", err);
          alert("Network error during verification");
      }
  };

  const stats = calculateAnalytics();

  if (loading) return <div className="loading-spinner"></div>;

  return (
    <div className="dashboard-container">
      {/* Elite Sidebar */}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!isCollapsed && <span className="sidebar-logo">{t('admin_hub').split(' ')[0]} Admin</span>}
          <button className="sidebar-toggle" onClick={() => setIsCollapsed(!isCollapsed)}>
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <div 
            className={`sidebar-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <div className="sidebar-icon"><BarChart3 size={20} /></div>
            <span className="sidebar-label">{t('store_insights')}</span>
          </div>
          <div 
            className={`sidebar-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <div className="sidebar-icon"><Users size={20} /></div>
            <span className="sidebar-label">{t('customer_hub').split(' ')[1] || 'Users'}</span>
          </div>
          <div 
            className={`sidebar-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <div className="sidebar-icon"><ShoppingCart size={20} /></div>
            <span className="sidebar-label">{t('fulfillment')}</span>
          </div>
          <div 
            className={`sidebar-item ${activeTab === 'verification' ? 'active' : ''}`}
            onClick={() => setActiveTab('verification')}
          >
            <div className="sidebar-icon"><ShieldCheck size={20} /></div>
            <span className="sidebar-label">{t('verification_settings').split(' ')[0]}</span>
          </div>
          <div 
            className={`sidebar-item ${activeTab === 'crisis' ? 'active' : ''}`}
            onClick={() => setActiveTab('crisis')}
          >
            <div className="sidebar-icon"><AlertCircle size={20} /></div>
            <span className="sidebar-label">{t('hub_support').split(' ')[1]}</span>
            {disputes.filter(d => d.status === 'admin_review').length > 0 && (
              <span className="cart-badge" style={{ position: 'static', marginLeft: '5px' }}>{disputes.filter(d => d.status === 'admin_review').length}</span>
            )}
          </div>
        </nav>

        <div className="sidebar-footer" style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%' }}></div>
            {!isCollapsed && <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Elite Node active</span>}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main animate-fade-in">
        <header style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{t('admin_hub')}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Elite Management & Global Trade Audit Console</p>
        </header>

        {activeTab === 'analytics' && (
          <>
            <div className="analytics-grid">
              <div className="analytics-card">
                <p className="card-title">{t('today_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.daily)}</h2>
                <div className="card-trend trend-up">
                  <TrendingUp size={14} /> +12.5% vs yesterday
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('monthly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.monthly)}</h2>
                <div className="card-trend trend-up">
                  <TrendingUp size={14} /> +4.2% peak season
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('yearly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.yearly)}</h2>
                <div className="card-trend trend-up">
                  <TrendingUp size={14} /> Target achieved early
                </div>
              </div>
            </div>

            <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
               {Array.isArray(products) && products.map(p => (
                 <div key={p._id} className="analytics-card" style={{ padding: '12px' }}>
                   <img 
                    src={p.images?.[0]?.startsWith('http') 
                        ? p.images[0] 
                        : `${import.meta.env.VITE_API_URL.replace('/api', '')}${p.images?.[0] || '/uploads/placeholder.png'}`} 
                    alt={p.name} 
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} 
                   />
                   <p style={{ fontWeight: 700, margin: 0 }}>{p.name}</p>
                   <p style={{ color: 'var(--teal)', fontWeight: 800 }}>{formatPrice(p.price)}</p>
                   <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('stock')}: {p.stock}</p>
                 </div>
               ))}
             </div>

            <div className="analytics-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))' }}>
              <div className="analytics-card" style={{ background: '#f8fafc' }}>
                <p className="card-title">Accumulated GTV</p>
                <h2 className="card-value" style={{ fontSize: '2.5rem', color: 'var(--teal)' }}>
                  {formatPrice(stats.totalGTV)}
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Simulated across 7 global currencies.</p>
              </div>
              <div className="analytics-card">
                <p className="card-title">Tax Compliance Volume</p>
                <h2 className="card-value">{formatPrice(stats.totalTax)}</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>VAT & Global Logistics Taxes collected.</p>
              </div>
            </div>
          </>
        )}

        {activeTab === 'users' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>Global User Index</h3>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Elite Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 700 }}>{u.username}</td>
                      <td>{u.email}</td>
                      <td><span className={`badge badge-light`}>{u.role?.toUpperCase()}</span></td>
                      <td>
                        {u.isVerified ? (
                          <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <ShieldCheck size={14} /> Verified
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Standard</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>Global Transaction Log</h3>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('ref')}</th>
                    <th>{t('recipient')}</th>
                    <th>Total Settlement</th>
                    <th>{t('date') || 'Date'}</th>
                    <th>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                   {Array.isArray(orders) && orders.map(o => (
                     <tr key={o._id}>
                       <td style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>#{o._id.slice(-8).toUpperCase()}</td>
                       <td>{o.user?.username || 'Guest'}</td>
                       <td style={{ fontWeight: 800, color: 'var(--teal)' }}>{formatPrice(o.totalPrice)}</td>
                       <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                       <td>
                         <span className={`badge ${o.isPaid ? 'badge-success' : 'badge-danger'}`}>
                           {o.isPaid ? 'PAID' : 'AWAITING'}
                         </span>
                       </td>
                     </tr>
                   ))}
                 </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'verification' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>Verification Audit</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Review and toggle "Elite Trust" status for platform participants.</p>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Trust Level</th>
                    <th>Toggle Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 700 }}>{u.username}</td>
                      <td>{u.role}</td>
                      <td>
                        <span className={`badge ${u.isVerified ? 'badge-success' : 'badge-light'}`}>
                          {u.isVerified ? 'ELITE TRUST' : 'STANDARD'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className={`btn btn-sm ${u.isVerified ? 'btn-secondary' : 'btn-teal'}`}
                          onClick={() => handleToggleVerification(u._id, u.isVerified)}
                        >
                          {u.isVerified ? 'Revoke Trust' : 'Verify Identity'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'crisis' && (
          <div className="card" style={{ padding: '40px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <h3>Elite Mediation Bureau</h3>
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 16px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 800 }}>
                CRITICAL: {disputes.filter(d => d.status === 'admin_review').length} Escalations
              </div>
            </div>
            
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('ref')}</th>
                    <th>{t('recipient')}</th>
                    <th>Reason</th>
                    <th>Priority</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {disputes.map(d => (
                    <tr key={d._id} style={{ background: d.status === 'admin_review' ? '#fef2f2' : 'transparent' }}>
                      <td style={{ fontSize: '0.75rem' }}>#{d._id.slice(-8).toUpperCase()}</td>
                      <td>{d.buyer?.username}</td>
                      <td>{d.reason}</td>
                      <td>
                         <span className={`badge ${d.status === 'admin_review' ? 'badge-danger' : 'badge-success'}`}>
                           {d.status === 'admin_review' ? 'ADMIN_NEEDED' : d.status}
                         </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-teal" 
                          onClick={() => window.open(`/support/dispute/${d._id}`, '_blank')}
                        >
                          Step In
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
    </div>
  );
}
