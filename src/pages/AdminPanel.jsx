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
      
      const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, "");
      const [ordersRes, usersRes, productsRes, disputeRes] = await Promise.all([
        fetch(`${baseUrl}/orders`, { headers }).then(r => r.json()),
        fetch(`${baseUrl}/users`, { headers }).then(r => r.json()),
        fetch(`${baseUrl}/products`).then(r => r.json()),
        fetch(`${baseUrl}/disputes`, { headers }).then(r => r.json())
      ]);
      
      // Handle both raw array (old) and { data: [...] } (Elite 2.0)
      setOrders(ordersRes.data || (Array.isArray(ordersRes) ? ordersRes : []));
      setUsers(Array.isArray(usersRes) ? usersRes : []);
      setProducts(productsRes.data || (Array.isArray(productsRes) ? productsRes : []));
      setDisputes(Array.isArray(disputeRes) ? disputeRes : []);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const calculateAnalytics = () => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart);
    yesterdayStart.setDate(yesterdayStart.getDate() - 1);
    
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const paidOrders = orders.filter(o => o.isPaid);
    
    // Revenue Calculations (Settled Funds Only)
    const daily = paidOrders
      .filter(o => new Date(o.paidAt) >= todayStart)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const yesterdayRevenue = paidOrders
      .filter(o => {
          const d = new Date(o.paidAt);
          return d >= yesterdayStart && d < todayStart;
      })
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const monthly = paidOrders
      .filter(o => new Date(o.paidAt) >= thisMonthStart)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const lastMonthRevenue = paidOrders
      .filter(o => {
          const d = new Date(o.paidAt);
          return d >= lastMonthStart && d <= lastMonthEnd;
      })
      .reduce((sum, o) => sum + o.totalPrice, 0);

    // GTV & Performance (Inclusive of All Orders)
    const yearly = orders
      .filter(o => new Date(o.createdAt) >= new Date(now.getFullYear(), 0, 1))
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const totalGTV = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    const totalTax = orders.reduce((sum, o) => sum + (o.taxPrice || 0), 0);

    // Trend Calculations
    const calcTrend = (current, previous) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
    };

    const dailyTrend = calcTrend(daily, yesterdayRevenue);
    const monthlyTrend = calcTrend(monthly, lastMonthRevenue);

    return { 
        daily, yesterdayRevenue, dailyTrend,
        monthly, lastMonthRevenue, monthlyTrend,
        yearly, totalGTV, totalTax 
    };
  };

  const getBaseUrl = () => import.meta.env.VITE_API_URL.replace(/\/$/, "");

  const solveImagePath = (path) => {
    if (!path) return '/uploads/placeholder.png';
    if (path.startsWith('http')) return path;
    const baseUrl = getBaseUrl().replace('/api', '');
    return `${baseUrl}/${path.replace(/^\//, '')}`;
  };

  const handleToggleVerification = async (userId, currentState) => {
      try {
          const token = localStorage.getItem("vendorhub_token");
          const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, "");
          const res = await fetch(`${baseUrl}/users/${userId}/verify`, {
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

  const handleApproveShop = async (shopId, status) => {
    try {
        const token = localStorage.getItem("vendorhub_token");
        const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, "");
        const res = await fetch(`${baseUrl}/shops/${shopId}/approve`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ status })
        });
        
        if (res.ok) {
            fetchData();
        } else {
            const data = await res.json();
            alert(data.message || "Approval failed");
        }
    } catch (err) {
        console.error("Shop approval failed:", err);
        alert("Network error during approval");
    }
  };

  const handleDeleteProduct = async (productId) => {
      if (!window.confirm(t('delete_product_confirm'))) return;
      try {
          const token = localStorage.getItem("vendorhub_token");
          const res = await fetch(`${import.meta.env.VITE_API_URL}/products/${productId}`, {
              method: 'DELETE',
              headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
              fetchData();
          } else {
              const data = await res.json();
              alert(data.message || "Failed to delete product");
          }
      } catch (err) {
          console.error("Delete failed:", err);
          alert("Error deleting product");
      }
  };

  const handleDeleteUser = async (userId) => {
      if (!window.confirm(t('delete_user_confirm'))) return;
      try {
          const token = localStorage.getItem("vendorhub_token");
          const res = await fetch(`${import.meta.env.VITE_API_URL}/users/${userId}`, {
              method: 'DELETE',
              headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
              fetchData();
          } else {
              const data = await res.json();
              alert(data.message || "Failed to delete user");
          }
      } catch (err) {
          console.error("Delete failed:", err);
          alert("Error deleting user");
      }
  };

  const stats = calculateAnalytics();

  if (loading) return <div className="loading-spinner"></div>;

  return (
    <div className="dashboard-container">
      {/* Elite Sidebar */}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!isCollapsed && <span className="sidebar-logo">{t('admin_hub').split(' ')[0]} {t('admin')}</span>}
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
            <span className="sidebar-label">{t('global_user_index').split(' ')[1] || t('users')}</span>
          </div>
          <div 
            className={`sidebar-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <div className="sidebar-icon"><Package size={20} /></div>
            <span className="sidebar-label">{t('marketplace_inventory').split(' ')[1] || t('products')}</span>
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
          <div 
            className={`sidebar-item ${activeTab === 'shops' ? 'active' : ''}`}
            onClick={() => setActiveTab('shops')}
          >
            <div className="sidebar-icon"><Globe size={20} /></div>
            <span className="sidebar-label">{t('store_approvals')}</span>
            {users.filter(u => u.role === 'vendor' && u.shopStatus === 'pending').length > 0 && (
              <span className="cart-badge" style={{ position: 'static', marginLeft: '5px', background: 'var(--teal)' }}>
                {users.filter(u => u.role === 'vendor' && u.shopStatus === 'pending').length}
              </span>
            )}
          </div>
        </nav>

        <div className="sidebar-footer" style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%' }}></div>
            {!isCollapsed && <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{t('admin_node_active')}</span>}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main animate-fade-in">
        <header style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{t('admin_hub')}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{t('admin_audit_console')}</p>
        </header>

        {activeTab === 'analytics' && (
          <>
            <div className="analytics-grid">
              <div className="analytics-card">
                <p className="card-title">{t('today_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.daily)}</h2>
                <div className={`card-trend ${stats.dailyTrend >= 0 ? 'trend-up' : 'trend-down'}`}>
                  {stats.dailyTrend >= 0 ? <TrendingUp size={14} /> : <TrendingUp size={14} style={{ transform: 'rotate(180deg)' }} />}
                  {stats.dailyTrend.toFixed(1)}% vs yesterday
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('monthly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.monthly)}</h2>
                <div className={`card-trend ${stats.monthlyTrend >= 0 ? 'trend-up' : 'trend-down'}`}>
                  {stats.monthlyTrend >= 0 ? <TrendingUp size={14} /> : <TrendingUp size={14} style={{ transform: 'rotate(180deg)' }} />}
                  {stats.monthlyTrend.toFixed(1)}% vs last month
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('yearly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.yearly)}</h2>
                <div className="card-trend trend-up">
                  <Activity size={14} /> {t('analytics_peak') || "Real-time Fiscal Audit"}
                </div>
              </div>
            </div>

            <div className="analytics-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', marginTop: '32px' }}>
              <div className="analytics-card" style={{ background: '#f8fafc' }}>
                <p className="card-title">{t('accumulated_gtv')}</p>
                <h2 className="card-value" style={{ fontSize: '2.5rem', color: 'var(--teal)' }}>
                  {formatPrice(stats.totalGTV)}
                </h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t('settlement_desc')}</p>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('tax_compliance_volume')}</p>
                <h2 className="card-value">{formatPrice(stats.totalTax)}</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t('tax_logistics_desc')}</p>
              </div>
            </div>
          </>
        )}

        {activeTab === 'users' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>{t('global_user_index')}</h3>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('username')}</th>
                    <th>{t('email')}</th>
                    <th>{t('role')}</th>
                    <th>{t('elite_status')}</th>
                    <th>{t('action')}</th>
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
                            <ShieldCheck size={14} /> {t('verified')}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>{t('unverified_status')}</span>
                        )}
                      </td>
                      <td>
                         <button className="btn btn-sm btn-outline" style={{ color: '#ef4444', borderColor: '#fee2e2' }} onClick={() => handleDeleteUser(u._id)}>
                            {t('action')}
                         </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>{t('marketplace_inventory')}</h3>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('image') || "รูป"}</th>
                    <th>{t('design_name')}</th>
                    <th>{t('category')}</th>
                    <th>{t('price')}</th>
                    <th>{t('stock')}</th>
                    <th>{t('action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p._id}>
                      <td>
                         <img 
                           src={solveImagePath(p.images?.[0])} 
                           alt={p.name} 
                           style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} 
                         />
                      </td>
                      <td style={{ fontWeight: 700 }}>{p.name}</td>
                      <td>
                         <span style={{ fontSize: '0.75rem', background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                           {p.category?.name || 'Uncategorized'}
                         </span>
                      </td>
                      <td style={{ color: 'var(--teal)', fontWeight: 800 }}>{formatPrice(p.price)}</td>
                      <td>{p.stock}</td>
                      <td>
                         <button className="btn btn-sm btn-outline" style={{ color: '#ef4444', borderColor: '#fee2e2' }} onClick={() => handleDeleteProduct(p._id)}>
                            {t('action')}
                         </button>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                     <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No products found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>{t('fulfillment_hub')}</h3>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('ref')}</th>
                    <th>{t('recipient')}</th>
                    <th>{t('total')}</th>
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
            <h3 style={{ marginBottom: '24px' }}>{t('verification_settings')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>{t('verification_desc')}</p>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('username')}</th>
                    <th>{t('role')}</th>
                    <th>{t('elite_status')}</th>
                    <th>{t('action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 700 }}>{u.username}</td>
                      <td>{u.role}</td>
                      <td>
                        <span className={`badge ${u.isVerified ? 'badge-success' : 'badge-light'}`}>
                          {u.isVerified ? t('elite_trust') : t('standard')}
                        </span>
                      </td>
                      <td>
                        <button 
                          className={`btn btn-sm ${u.isVerified ? 'btn-secondary' : 'btn-teal'}`}
                          onClick={() => handleToggleVerification(u._id, u.isVerified)}
                        >
                          {u.isVerified ? t('revoke_trust') : t('verify_identity')}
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
              <h3>{t('mediation_bureau')}</h3>
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 16px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 800 }}>
                CRITICAL: {disputes.filter(d => d.status === 'admin_review').length} {t('escalations')}
              </div>
            </div>
            
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('ref')}</th>
                    <th>{t('recipient')}</th>
                    <th>{t('reason') || "Reason"}</th>
                    <th>{t('priority')}</th>
                    <th>{t('action')}</th>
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
                           {d.status === 'admin_review' ? t('admin_needed') : d.status.toUpperCase()}
                         </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-teal" 
                          onClick={() => window.open(`/support/dispute/${d._id}`, '_blank')}
                        >
                          {t('step_in')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'shops' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3 style={{ marginBottom: '24px' }}>{t('store_approvals')}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>{t('store_approval_desc')}</p>
            
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('shop_name') || "Shop"} / {t('username')}</th>
                    <th>{t('date')}</th>
                    <th>{t('status')}</th>
                    <th>{t('action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => u.role === 'vendor').map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ 
                            width: '40px', height: '40px', borderRadius: '8px', 
                            background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            overflow: 'hidden'
                          }}>
                             {u.shopLogo ? (
                               <img src={u.shopLogo.startsWith('http') ? u.shopLogo : `${import.meta.env.VITE_API_URL.replace('/api', '')}${u.shopLogo}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Logo" />
                             ) : (
                               <span style={{ fontSize: '1.2rem' }}>🏢</span>
                             )}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700 }}>{u.shopName || u.username}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge ${u.shopStatus === 'approved' ? 'badge-success' : (u.shopStatus === 'suspended' ? 'badge-danger' : 'badge-light')}`}>
                          {u.shopStatus === 'approved' ? t('verified') : (u.shopStatus === 'suspended' ? "ระงับการใช้งาน" : t('pending'))}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {u.shopStatus !== 'approved' && (
                            <button className="btn btn-sm btn-teal" onClick={() => handleApproveShop(u._id, 'approved')}>
                              {t('approve') || "อนุมัติ"}
                            </button>
                          )}
                          {u.shopStatus !== 'suspended' && (
                            <button className="btn btn-sm btn-outline" style={{ color: '#ef4444', borderColor: '#fee2e2' }} onClick={() => handleApproveShop(u._id, 'suspended')}>
                              {t('suspend') || "ระงับ"}
                            </button>
                          )}
                          <button className="btn btn-sm btn-outline" onClick={() => window.open(`/shops/${u._id}`, '_blank')}>
                             {t('view_profile') || "ดูโปรไฟล์"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.filter(u => u.role === 'vendor').length === 0 && (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                        {t('no_vendors_found') || "ไม่พบรายชื่อผู้ขายในบัญชีรายชื่อ"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
