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
  const [profile, setProfile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [serverStats, setServerStats] = useState({ daily: 0, monthly: 0, yearly: 0 });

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

  const getBaseUrl = () => import.meta.env.VITE_API_URL.replace(/\/$/, "");

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("vendorhub_token");
      const headers = { Authorization: `Bearer ${token}` };
      const baseUrl = getBaseUrl();
      
      const [ordersRes, productsRes, categoriesRes, profileRes, statsRes] = await Promise.all([
        fetch(`${baseUrl}/orders/shop`, { headers }).then(r => r.json()),
        fetch(`${baseUrl}/products/vendor`, { headers }).then(r => r.json()),
        fetch(`${baseUrl}/products/categories`).then(r => r.json()),
        fetch(`${baseUrl}/users/profile`, { headers }).then(r => r.json()),
        fetch(`${baseUrl}/orders/analytics/shop`, { headers }).then(r => r.json())
      ]);
      
      // Handle both raw array (old) and { data: [...] } (Elite 2.0)
      setOrders(ordersRes.data || (Array.isArray(ordersRes) ? ordersRes : []));
      setProducts(productsRes.data || (Array.isArray(productsRes) ? productsRes : []));
      setCategories(Array.isArray(categoriesRes) ? categoriesRes : []);
      setProfile(profileRes);
      setServerStats(statsRes);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const solveImagePath = (path) => {
    if (!path) return '/uploads/placeholder.png';
    if (path.startsWith('http')) return path;
    const baseUrl = getBaseUrl().replace('/api', '');
    return `${baseUrl}/${path.replace(/^\//, '')}`;
  };

  // Removed client-side calculation to favor server-side analytics API
  const stats = serverStats;

  const handlePrintLabel = (order) => {
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    const orderRef = order._id.slice(-8).toUpperCase();
    const date = new Date().toLocaleDateString('th-TH');
    const shopName = profile?.shopName || profile?.username || "ELITE STORE";
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Shipping Label - ${orderRef}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
            body { 
              margin: 0; padding: 0; 
              font-family: 'Inter', 'Sarabun', sans-serif; 
              background: white;
            }
            .label-page {
              width: 100mm;
              height: 150mm;
              padding: 5mm;
              box-sizing: border-box;
              border: 1px solid #eee;
              margin: auto;
            }
            .header {
              border-bottom: 2px solid black;
              padding-bottom: 10px;
              margin-bottom: 15px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
            }
            .logo { font-weight: 900; font-size: 1.4rem; letter-spacing: -1px; }
            .order-id { font-family: monospace; font-size: 0.8rem; margin-top: 5px; }
            
            .section { margin-bottom: 15px; }
            .title { 
              font-size: 0.7rem; 
              font-weight: 900; 
              text-transform: uppercase; 
              background: black; 
              color: white; 
              padding: 2px 6px;
              display: inline-block;
              margin-bottom: 5px;
            }
            
            .address-box {
                border: 1.5px solid black;
                padding: 10px;
                min-height: 40mm;
            }
            .name { font-weight: 900; font-size: 1.1rem; margin-bottom: 4px; }
            .address-text { font-size: 0.9rem; line-height: 1.4; }
            
            .footer-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-top: 20px;
                border-top: 1px solid #ddd;
                padding-top: 10px;
            }
            .qr-mock {
                width: 60px;
                height: 60px;
                border: 2px solid black;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 0.4rem;
                text-align: center;
                font-weight: bold;
            }
            .barcode-mock {
                height: 40px;
                background: repeating-linear-gradient(90deg, black, black 2px, white 2px, white 4px);
                width: 100%;
                margin-top: 10px;
            }
            @media print {
              .no-print { display: none; }
              .label-page { border: none; }
            }
          </style>
        </head>
        <body>
          <div class="label-page">
            <div class="header">
              <div>
                <div class="logo">ELITE MARKET</div>
                <div class="order-id">REF: #${orderRef}</div>
              </div>
              <div style="font-size: 0.7rem; text-align: right; font-weight: bold;">
                DATE: ${date}<br>
                ${order.paymentMethod === 'EliteWallet' ? 'PREPAID' : 'COD'}
              </div>
            </div>

            <div class="section">
              <div class="title">SHIP FROM</div>
              <div style="font-size: 0.85rem;">
                <strong>${shopName}</strong><br>
                Elite Fulfillment Center (Bangkok HUB)
              </div>
            </div>

            <div class="section">
              <div class="title">SHIP TO</div>
              <div class="address-box">
                <div class="name">${order.user?.username || 'ELITE CLIENT'}</div>
                <div class="address-text">
                  ${order.shippingAddress?.address || 'No address provided'}<br>
                  ${order.shippingAddress?.city || ''} ${order.shippingAddress?.postalCode || ''}<br>
                  THAILAND
                </div>
              </div>
            </div>

            <div class="barcode-mock"></div>
            <div style="text-align: center; font-size: 0.6rem; font-family: monospace; margin-top: 2px;">(01)98876543210(21)${orderRef}</div>

            <div class="footer-grid">
               <div>
                  <div class="title">TRACKING</div>
                  <div style="font-weight: 900; font-size: 1.1rem;">VH-${orderRef}</div>
                  <div style="font-size: 0.6rem; color: #666; margin-top: 4px;">SCAN FOR REAL-TIME UPDATES</div>
               </div>
               <div style="display: flex; justify-content: flex-end;">
                  <div class="qr-mock">ELITE<br>LOGISTICS</div>
               </div>
            </div>

            <div style="margin-top: 20px; text-align: center; font-size: 0.7rem; color: #888;">
              Thank you for shopping at Elite Marketplace
            </div>

            <div class="no-print" style="margin-top: 30px;">
                <button onclick="window.print()" style="width: 100%; padding: 12px; background: black; color: white; border: none; font-weight: bold; cursor: pointer; border-radius: 4px;">
                   PRINT LABEL
                </button>
            </div>
          </div>
          <script>
            // Auto print focus
            window.onload = () => {
              // window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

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
      const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, "");

      const res = await fetch(`${baseUrl}/products/`, {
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

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
        const token = localStorage.getItem("vendorhub_token");
        const res = await fetch(`${import.meta.env.VITE_API_URL}/shops/profile`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(profile)
        });
        if (res.ok) {
            alert(t('save_success') || "Shop profile updated successfully!");
            fetchData();
        } else {
            const data = await res.json();
            alert(data.message || "Failed to update profile");
        }
    } catch (err) {
        console.error("Update profile failed:", err);
        alert("Error updating profile");
    } finally {
        setIsSaving(false);
    }
  };

  const handleProfileImageUpload = async (e, type) => {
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
            setProfile(prev => ({ ...prev, [type]: data.url }));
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

  const handleDeleteProduct = async (productId) => {
      if (!window.confirm(t('confirm_delete') || "Are you sure you want to delete this product?")) return;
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

  if (loading) return <div className="loading-spinner"></div>;

  return (
    <div className="dashboard-container">
      {/* Elite Sidebar */}
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!isCollapsed && <span className="sidebar-logo">{t('seller_center').split(' ')[0]} {t('seller_center').split(' ')[1]}</span>}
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
          <div 
            className={`sidebar-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <div className="sidebar-icon"><SettingsIcon size={20} /></div>
            <span className="sidebar-label">{t('shop_settings')}</span>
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
                <div className={`card-trend trend-up`}>
                  <TrendingUp size={14} /> Real-time Sync
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('monthly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.monthly)}</h2>
                <div className="card-trend trend-up">
                  <Activity size={14} /> Real-time Sync
                </div>
              </div>
              <div className="analytics-card">
                <p className="card-title">{t('yearly_revenue')}</p>
                <h2 className="card-value">{formatPrice(stats.yearly)}</h2>
                <div className="card-trend trend-up">
                  <ShieldCheck size={14} /> {t('verified_merchant') || "Verified Elite Merchant"}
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
                        {o.isReceived ? (
                           <span className="badge badge-success" style={{ background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }}>
                              {t('received_status')}
                           </span>
                        ) : o.isDelivered ? (
                           <span className="badge" style={{ background: '#e0f2fe', color: '#075985', border: '1px solid #bae6fd' }}>
                              {t('shipped')}
                           </span>
                        ) : (
                           <span className="badge badge-light">{t('awaiting')}</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-sm btn-outline" onClick={() => handlePrintLabel(o)}>
                            <Printer size={14} /> {t('print_label')}
                          </button>
                          {!o.isDelivered && (
                            <button 
                              className="btn btn-sm btn-teal hover-lift" 
                              style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }} 
                              onClick={() => handleUpdateTracking(o._id)}
                            >
                              <Truck size={14} /> {t('fulfill')}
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
                    <h4 style={{ marginBottom: '20px' }}>{t('elite_product_creator')}</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                        <div className="form-group">
                            <label>{t('design_name')}</label>
                            <input type="text" className="form-control" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>{t('base_price')}</label>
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
                                    <img src={solveImagePath(img)} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} alt="Preview" />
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
                  <img 
                    src={solveImagePath(p.images?.[0])} 
                    alt={p.name} 
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} 
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                     <div>
                       <p style={{ fontWeight: 700, margin: 0 }}>{p.name}</p>
                       <span style={{ fontSize: '0.65rem', background: 'var(--teal-light)', color: 'var(--teal)', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                         {p.category?.name || 'Uncategorized'}
                       </span>
                     </div>
                     <button className="btn btn-sm btn-outline" style={{ color: 'red', borderColor: '#fee2e2', padding: '4px 8px' }} onClick={() => handleDeleteProduct(p._id)}>
                       🗑️
                     </button>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                     <div>
                       <p style={{ color: 'var(--teal)', fontWeight: 800, margin: 0 }}>{formatPrice(p.price)}</p>
                       <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>{t('stock')}: {p.stock}</p>
                     </div>
                  </div>
                </div>
              ))}
              {products.length === 0 && (
                 <p style={{ color: 'var(--text-secondary)' }}>You haven't listed any products yet.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && profile && (
          <div className="card" style={{ padding: '40px' }}>
            <h3>{t('shop_settings') || "Storefront Customization"}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Personalize how customers see your brand.</p>

            <form onSubmit={handleUpdateProfile}>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                  <div className="form-group">
                    <label>{t('shop_name') || "Shop Display Name"}</label>
                    <input 
                       type="text" 
                       className="form-control" 
                       value={profile.shopName || profile.username || ""} 
                       onChange={e => setProfile({...profile, shopName: e.target.value})} 
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('shop_status') || "Account Status"}</label>
                    <div style={{ padding: '10px 15px', background: '#f8fafc', borderRadius: '8px', fontSize: '0.85rem' }}>
                       <span className={`badge ${profile.shopStatus === 'approved' ? 'badge-success' : 'badge-danger'}`}>
                         {profile.shopStatus?.toUpperCase() || 'PENDING'}
                       </span>
                    </div>
                  </div>
               </div>

               <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label>{t('shop_bio') || "Store Description / Bio"}</label>
                  <textarea 
                    className="form-control" 
                    rows="4" 
                    value={profile.shopDescription || ""} 
                    onChange={e => setProfile({...profile, shopDescription: e.target.value})}
                    placeholder="Tell your story..."
                  ></textarea>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', marginBottom: '32px' }}>
                  <div>
                    <label>{t('shop_banner') || "Store Header Banner (1200x300 recommended)"}</label>
                    <div style={{ 
                      width: '100%', height: '120px', background: '#f1f5f9', borderRadius: '12px',
                      backgroundImage: profile.shopBanner ? `url(${profile.shopBanner.startsWith('http') ? profile.shopBanner : `${import.meta.env.VITE_API_URL.replace('/api', '')}${profile.shopBanner}`})` : 'none',
                      backgroundSize: 'cover', backgroundPosition: 'center', marginBottom: '12px',
                      border: '2px dashed #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {!profile.shopBanner && <span style={{ color: '#94a3b8' }}>No Banner Set</span>}
                    </div>
                    <input type="file" onChange={(e) => handleProfileImageUpload(e, 'shopBanner')} />
                  </div>
                  <div>
                    <label>{t('shop_logo') || t('logo')}</label>
                    <div style={{ 
                       width: '100px', height: '100px', borderRadius: '50%', background: '#f1f5f9',
                       backgroundImage: profile.shopLogo ? `url(${profile.shopLogo.startsWith('http') ? profile.shopLogo : `${import.meta.env.VITE_API_URL.replace('/api', '')}${profile.shopLogo}`})` : 'none',
                       backgroundSize: 'cover', marginBottom: '12px', border: '2px solid #e2e8f0',
                       display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                       {!profile.shopLogo && <span style={{ fontSize: '2rem' }}>🏢</span>}
                    </div>
                    <input type="file" onChange={(e) => handleProfileImageUpload(e, 'shopLogo')} />
                  </div>
               </div>

               <h4 style={{ marginBottom: '20px' }}>{t('social_presence')}</h4>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '40px' }}>
                  <div className="form-group">
                    <label>Facebook</label>
                    <input 
                      type="text" className="form-control" 
                      value={profile.socialLinks?.facebook || ""} 
                      onChange={e => setProfile({...profile, socialLinks: {...profile.socialLinks, facebook: e.target.value}})} 
                    />
                  </div>
                  <div className="form-group">
                    <label>Instagram</label>
                    <input 
                      type="text" className="form-control" 
                      value={profile.socialLinks?.instagram || ""} 
                      onChange={e => setProfile({...profile, socialLinks: {...profile.socialLinks, instagram: e.target.value}})} 
                    />
                  </div>
                  <div className="form-group">
                    <label>LINE ID</label>
                    <input 
                      type="text" className="form-control" 
                      value={profile.socialLinks?.line || ""} 
                      onChange={e => setProfile({...profile, socialLinks: {...profile.socialLinks, line: e.target.value}})} 
                    />
                  </div>
               </div>

               <button type="submit" className="btn btn-teal" disabled={isSaving}>
                  {isSaving ? t("saving_state") : t("commit_shop_profile")}
               </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
