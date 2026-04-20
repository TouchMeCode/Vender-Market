import React, { useState, useEffect } from 'react';
import { useSettings } from "../context/SettingsContext";
import pusher from "../pusher";
import { 
  ShoppingBag, LayoutDashboard, Truck, Settings as SettingsIcon,
  ChevronLeft, ChevronRight, TrendingUp, Package, 
  Printer, ExternalLink, ShieldCheck, Activity
} from "lucide-react";

export default function VendorDashboard() {
  const { t, formatPrice, language } = useSettings();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();

    // [Elite Phase F] Subscribe to Pusher Channels
    const ordersChannel = pusher.subscribe('orders');

    ordersChannel.bind('new_order', (data) => {
      console.log("New order for vendor via Pusher:", data);
      fetchData();
    });

    ordersChannel.bind('order_update', () => fetchData());

    return () => {
      ordersChannel.unbind_all();
      ordersChannel.unsubscribe();
    };
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("vendorhub_token");
      const headers = { Authorization: `Bearer ${token}` };
      
      const [ordersRes, productsRes, categoriesRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/orders/shop`, { headers }).then(r => r.json()),
        fetch(`${import.meta.env.VITE_API_URL}/products/vendor`, { headers }).then(r => r.json()),
        fetch(`${import.meta.env.VITE_API_URL}/products/categories`).then(r => r.json())
      ]);
      
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      setProducts(Array.isArray(productsRes) ? productsRes : []);
      setCategories(Array.isArray(categoriesRes) ? categoriesRes : []);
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

    const paidOrders = Array.isArray(orders) ? orders.filter(o => o.isPaid) : [];
    
    const daily = paidOrders
      .filter(o => new Date(o.paidAt) >= today)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const monthly = paidOrders
      .filter(o => new Date(o.paidAt) >= firstDayMonth)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    const yearly = paidOrders
      .filter(o => new Date(o.paidAt) >= firstDayYear)
      .reduce((sum, o) => sum + o.totalPrice, 0);

    return { daily, monthly, yearly };
  };

  const stats = calculateAnalytics();

  const handleUpdateTracking = async (orderId) => {
    try {
      const num = prompt(t('enter_tracking_number') || "Enter International Tracking Number:");
      if (!num) return;
      const carrier = prompt(t('enter_carrier') || "Enter Carrier (e.g., Kerry, DHL, FedEx):", "Kerry");
      
      const token = localStorage.getItem("vendorhub_token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/orders/${orderId}/vendor-status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ 
          isDelivered: true,
          trackingNumber: num,
          carrier: carrier
        })
      });
      
      if (res.ok) {
        alert(t('fulfillment_success') || "Shipment status updated & Tracking sent to customer! 🌍");
        fetchData();
      } else {
        throw new Error("Update failed");
      }
    } catch (err) {
      alert(t('fulfillment_failed') || "Fulfillment update failed.");
    }
  };

  // [Elite Phase G] Advanced Form State
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: 0,
    description: '',
    category: '',
    attributes: [], // ["Color", "Size"]
    variants: [], // [{ values: { Color: 'Red', Size: 'XL' }, price: 100, stock: 10 }]
    images: []
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const token = localStorage.getItem("vendorhub_token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/upload/product`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setNewProduct(prev => ({ ...prev, images: [...prev.images, data.url] }));
      } else {
        alert(data.message || "Upload failed");
      }
    } catch (err) {
      console.error("Image upload error:", err);
      alert("Error uploading image");
    } finally {
      setUploading(false);
    }
  };

  const handleAddProductSubmit = async () => {
    try {
      if (!newProduct.category) return alert("Please select a category");
      if (newProduct.images.length === 0) return alert("Please upload at least one image");

      const token = localStorage.getItem("vendorhub_token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/products`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
            ...newProduct,
            stock: newProduct.variants.length > 0 ? newProduct.variants.reduce((sum, v) => sum + v.stock, 0) : 10
        })
      });
      
      if (res.ok) {
        alert(t('add_success'));
        setIsAddingProduct(false);
        setNewProduct({ name: '', price: 0, description: '', category: '', attributes: [], variants: [], images: [] });
        fetchData();
      } else {
        const data = await res.json();
        throw new Error(data.message || "Failed to add product");
      }
    } catch (err) {
      alert(err.message || t('add_failed'));
    }
  };

  const addVariantRow = () => {
      const initialValues = {};
      newProduct.attributes.forEach(attr => initialValues[attr] = '');
      setNewProduct({
          ...newProduct,
          variants: [...newProduct.variants, { values: initialValues, price: newProduct.price || 0, stock: 10 }]
      });
  };

  if (loading) return <div className="loading-spinner"></div>;

  return (
    <div className="dashboard-container">
      {/* Elite Sidebar */}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!isCollapsed && <span className="sidebar-logo">{t('seller_center').split(' ')[0]} Elite</span>}
          <button className="sidebar-toggle" onClick={() => setIsCollapsed(!isCollapsed)}>
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          <div 
            className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="sidebar-icon"><LayoutDashboard size={20} /></div>
            <span className="sidebar-label">{t('dashboard')}</span>
          </div>
          <div 
            className={`sidebar-item ${activeTab === 'fulfillment' ? 'active' : ''}`}
            onClick={() => setActiveTab('fulfillment')}
          >
            <div className="sidebar-icon"><Truck size={20} /></div>
            <span className="sidebar-label">{t('fulfillment')}</span>
          </div>
          <div 
            className={`sidebar-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <div className="sidebar-icon"><ShoppingBag size={20} /></div>
            <span className="sidebar-label">{t('my_collection')}</span>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main animate-fade-in">
        <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{t('seller_center')}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>{t('seller_subtitle')}</p>
          </div>
          <div className="verified-trust-badge" style={{ padding: '10px 20px', fontSize: '0.8rem', background: 'var(--teal)', color: 'white' }}>
            <Activity size={16} /> {t('live_hub')}
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <>
            <div className="analytics-grid">
              <div className="analytics-card">
                <p className="card-title">{t('today_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.daily)}</h2>
                <div className="card-trend trend-up">
                  <TrendingUp size={14} /> +12.5% {language === 'th' ? 'เทียบกับเมื่อวาน' : 'vs yesterday'}
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('monthly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.monthly)}</h2>
                <div className="card-trend trend-up">
                  <TrendingUp size={14} /> {t('analytics_peak')}
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('yearly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.yearly)}</h2>
                <div className="card-trend trend-up">
                  <TrendingUp size={14} /> 98% {t('customer_satisfaction')}
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '30px', border: 'none', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <Activity size={20} color="var(--teal)" />
                <h3 style={{ margin: 0 }}>{t('recent_activity')}</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {t('system_synced')}
              </p>
            </div>
          </>
        )}

        {activeTab === 'fulfillment' && (
          <div className="card" style={{ padding: '40px' }}>
            <h3>{t('fulfillment_hub')}</h3>
            <div className="table-responsive" style={{ marginTop: '24px' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>{t('ref')}</th>
                    <th>{t('recipient')}</th>
                    <th>{t('status')}</th>
                    <th>{t('action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(orders) && orders.map(o => (
                    <tr key={o._id}>
                      <td style={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>#{o._id.slice(-6).toUpperCase()}</td>
                      <td>{o.user?.username || 'Elite Client'}</td>
                      <td>
                        <span className={`badge ${o.isDelivered ? 'badge-success' : 'badge-light'}`}>
                          {o.isDelivered ? t('shipped') : t('awaiting')}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-sm btn-outline" onClick={() => alert(`${t('print_label')}: ELITE-LOG-${o._id.slice(-8).toUpperCase()}`)}>
                            <Printer size={14} /> {t('print_label')}
                          </button>
                          {!o.isDelivered && (
                            <button className="btn btn-sm" style={{ background: 'var(--teal)', color: 'white' }} onClick={() => handleUpdateTracking(o._id)}>
                              {t('fulfill')}
                            </button>
                          )}
                        </div>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h3>{t('my_collection')}</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setIsAddingProduct(true)}>{t('add_design')}</button>
            </div>

            {isAddingProduct && (
                <div className="card" style={{ marginBottom: '32px', padding: '30px', background: '#f8fafc', border: '1px solid var(--teal)' }}>
                    <h4 style={{ marginBottom: '20px' }}>Elite Product Creator</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                        <div className="form-group">
                            <label>{t('design_name') || 'Design Name'}</label>
                            <input type="text" className="form-control" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>{t('base_price') || 'Base Price'}</label>
                            <input type="number" className="form-control" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                        <div className="form-group">
                            <label>{t('category') || 'Category'}</label>
                            <select className="form-control" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
                                <option value="">Select Category</option>
                                {categories.map(c => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>{t('product_image') || 'Product Media'}</label>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <input type="file" onChange={handleImageUpload} disabled={uploading} style={{ fontSize: '0.8rem' }} />
                                {uploading && <span className="animate-pulse" style={{ color: 'var(--teal)', fontSize: '0.8rem' }}>Uploading...</span>}
                            </div>
                        </div>
                    </div>

                    {newProduct.images.length > 0 && (
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', overflowX: 'auto', padding: '10px 0' }}>
                            {newProduct.images.map((img, idx) => (
                                <div key={idx} style={{ position: 'relative', width: '80px', height: '80px', flexShrink: 0 }}>
                                    <img src={img.startsWith('http') ? img : `${import.meta.env.VITE_API_URL.replace('/api', '')}${img}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} alt="Preview" />
                                    <button onClick={() => setNewProduct(prev => ({...prev, images: prev.images.filter((_, i) => i !== idx)}))} style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '12px', cursor: 'pointer' }}>×</button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label>{t('product_desc') || 'Description'}</label>
                        <textarea className="form-control" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} rows="3"></textarea>
                    </div>

                    <div style={{ marginBottom: '20px', padding: '20px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h5 style={{ margin: 0 }}>Inventory Attributes</h5>
                            <button className="btn btn-sm btn-outline" onClick={() => {
                                const attr = prompt(t('enter_attribute_prompt') || "Enter attribute (e.g. Color, Size):");
                                if (attr) setNewProduct({...newProduct, attributes: [...newProduct.attributes, attr]});
                            }}>+ {t('add_attribute') || 'Add Attribute'}</button>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            {newProduct.attributes.map(a => (
                                <span key={a} className="badge badge-teal" style={{ padding: '6px 12px' }}>{a}</span>
                            ))}
                        </div>
                    </div>

                    {newProduct.attributes.length > 0 && (
                        <div style={{ marginBottom: '20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <h5>Active Variants</h5>
                                <button className="btn btn-sm btn-secondary" onClick={addVariantRow}>+ Add SKU Row</button>
                            </div>
                            <table className="table">
                                <thead>
                                    <tr>
                                        {newProduct.attributes.map(a => <th key={a}>{a}</th>)}
                                        <th>{t('price') || 'Price'}</th>
                                        <th>{t('stock') || 'Stock'}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {newProduct.variants.map((v, vIdx) => (
                                        <tr key={vIdx}>
                                            {newProduct.attributes.map(a => (
                                                <td key={a}>
                                                    <input 
                                                        type="text" 
                                                        style={{ width: '80px', padding: '4px' }}
                                                        value={v.values[a]} 
                                                        onChange={e => {
                                                            const updated = [...newProduct.variants];
                                                            updated[vIdx].values[a] = e.target.value;
                                                            setNewProduct({...newProduct, variants: updated});
                                                        }}
                                                    />
                                                </td>
                                            ))}
                                            <td><input type="number" style={{ width: '80px', padding: '4px' }} value={v.price} onChange={e => {
                                                 const updated = [...newProduct.variants];
                                                 updated[vIdx].price = Number(e.target.value);
                                                 setNewProduct({...newProduct, variants: updated});
                                            }} /></td>
                                            <td><input type="number" style={{ width: '60px', padding: '4px' }} value={v.stock} onChange={e => {
                                                 const updated = [...newProduct.variants];
                                                 updated[vIdx].stock = Number(e.target.value);
                                                 setNewProduct({...newProduct, variants: updated});
                                            }} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn btn-teal" onClick={handleAddProductSubmit} style={{ flex: 1 }}>{t('publish_design') || 'Publish Design'}</button>
                        <button className="btn btn-secondary" onClick={() => setIsAddingProduct(false)}>{t('cancel') || 'Cancel'}</button>
                    </div>
                </div>
            )}
            <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
              {Array.isArray(products) && products.map(p => (
                <div key={p._id} className="analytics-card" style={{ padding: '12px' }}>
                  <img src={p.images?.[0] || 'https://via.placeholder.com/150'} alt={p.name} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} />
                  <p style={{ fontWeight: 700, margin: 0 }}>{p.name}</p>
                  <p style={{ color: 'var(--teal)', fontWeight: 800 }}>{formatPrice(p.price)}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('stock')}: {p.stock}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
