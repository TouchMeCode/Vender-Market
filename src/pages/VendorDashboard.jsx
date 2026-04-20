import { useState, useEffect } from "react";
import { mockDashboardStats } from "../data/mockData";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function VendorDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats] = useState(mockDashboardStats); 
  const [activeTab, setActiveTab] = useState("products"); // 'products' or 'orders'
  const [orders, setOrders] = useState([]);
  const [showCreateShop, setShowCreateShop] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast } = useToast();

  const [shopForm, setShopForm] = useState({ name: "", category: "", description: "" });
  const [productForm, setProductForm] = useState({ name: "", price: "", stock: "", description: "", category: "", imagePreview: null });
  const [editForm, setEditForm] = useState({ id: null, name: "", price: "", stock: "", description: "", status: "", imagePreview: null, category: "" });

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    setLoading(true);
    // Fetch products, categories, and orders
    Promise.all([
      fetch(`${API_URL}/products`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/products/categories`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/orders/shop`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("vendorhub_token")}` }
      }).then(r => r.json()).catch(() => [])
    ])
    .then(([allProducts, cats, shopOrders]) => {
      // Filter for this vendor
      const myProducts = allProducts.filter(p => p.vendor?._id === user?.id || p.vendor?.email === user?.email);
      setProducts(myProducts);
      setCategories(cats);
      setOrders(Array.isArray(shopOrders) ? shopOrders : []);
    })
    .catch(err => {
      console.error(err);
      addToast("Failed to load dashboard data");
    })
    .finally(() => {
      setLoading(false);
    });
  }, [user, API_URL]);

  const handleImageChange = (e, setForm) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        addToast("Image too large! Max 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({ ...prev, imagePreview: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateShop = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowCreateShop(false);
      setShopForm({ name: "", category: "", description: "" });
      addToast("Shop created successfully! 🏪");
    }, 1500);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem("vendorhub_token")}`
        },
        body: JSON.stringify({
          name: productForm.name,
          description: productForm.description,
          price: Number(productForm.price),
          stock: Number(productForm.stock),
          vendor: user?.id,
          category: productForm.category || (categories[0]?._id),
          images: productForm.imagePreview ? [productForm.imagePreview] : []
        })
      });
      
      if (!res.ok) throw new Error("API failed");
      const newProduct = await res.json();
      setProducts(prev => [newProduct, ...prev]);
      addToast("Product added successfully! 📦");
      setShowAddProduct(false);
      setProductForm({ name: "", price: "", stock: "", description: "", category: "", imagePreview: null });
    } catch (err) {
      console.error(err);
      addToast("เพิ่มสินค้าไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/products/${editForm.id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem("vendorhub_token")}`
        },
        body: JSON.stringify({
          name: editForm.name,
          description: editForm.description,
          price: Number(editForm.price),
          stock: Number(editForm.stock),
          category: editForm.category,
          images: editForm.imagePreview ? [editForm.imagePreview] : []
        })
      });

      if (!res.ok) throw new Error("Failed to update");
      const updated = await res.json();
      
      setProducts(prev => prev.map(p => p._id === updated._id ? updated : p));
      setShowEditProduct(null);
      addToast("อัปเดตสินค้าเรียบร้อย! ✏️");
    } catch (err) {
      console.error(err);
      addToast("อัปเดตไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (product) => {
    setEditForm({ 
      id: product._id, 
      name: product.name, 
      price: product.price, 
      stock: product.stock, 
      description: product.description,
      category: product.category?._id || product.category,
      status: product.stock > 0 ? "active" : "inactive",
      imagePreview: product.images?.[0] || null
    });
    setShowEditProduct(product._id);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/products/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem("vendorhub_token")}` }
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p._id !== id));
        addToast("ลบสินค้าเรียบร้อย 🗑️");
      }
    } catch(err) {
      console.error(err);
      addToast("เกิดข้อผิดพลาดในการลบ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      {loading && <Spinner text={activeTab === 'orders' ? "กำลังโหลดออเดอร์..." : "Processing..."} />}
      <ToastContainer toasts={toasts} />

      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Vendor Center</h1>
          <p className="page-subtitle">Premium Fashion Management Ecosystem</p>
        </div>
        <div className="header-actions">
          <button className={`btn ${activeTab === 'products' ? 'btn-teal' : 'btn-secondary'}`} onClick={() => setActiveTab("products")}>
            👕 Products
          </button>
          <button className={`btn ${activeTab === 'orders' ? 'btn-teal' : 'btn-secondary'}`} onClick={() => setActiveTab("orders")}>
            📦 Orders {orders.length > 0 && <span className="badge-notification">{orders.length}</span>}
          </button>
          {activeTab === 'products' && (
            <button className="btn btn-teal" onClick={() => setShowAddProduct(true)}>
              + Add New Design
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid animate-fade-in">
        <div className="stat-card">
          <div className="stat-icon">👗</div>
          <div className="stat-info">
            <span className="stat-value">{products.length}</span>
            <span className="stat-label">Designs</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🛍️</div>
          <div className="stat-info">
            <span className="stat-value">{orders.length}</span>
            <span className="stat-label">Sales</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💵</div>
          <div className="stat-info">
            <span className="stat-value">฿{orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0).toLocaleString()}</span>
            <span className="stat-label">Earnings</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <span className="stat-value">{products.reduce((sum, p) => sum + (p.stock || 0), 0)}</span>
            <span className="stat-label">Inventory</span>
          </div>
        </div>
      </div>

      {activeTab === "products" ? (
        <div className="card animate-fade-in" style={{ animationDelay: ".1s" }}>
          <div className="card-header">
            <h2>Collection Inventory</h2>
            <span className="item-count">{products.length} items</span>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th>Price</th>
                  <th>Inventory</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className="font-medium" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img src={product.images?.[0] || 'https://via.placeholder.com/40'} alt={product.name} 
                           style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-light)' }} />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{product.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{product.category?.name || "Uncategorized"}</span>
                      </div>
                    </td>
                    <td>฿{product.price.toLocaleString()}</td>
                    <td style={{ color: product.stock < 5 ? 'var(--danger)' : 'inherit' }}>
                      {product.stock} {product.stock < 5 && <span style={{ fontSize: '0.7rem' }}>(Low Stock)</span>}
                    </td>
                    <td>
                      <span className={`status-badge ${product.stock > 0 ? "status-active" : "status-inactive"}`}>
                        {product.stock > 0 ? "Published" : "Sold Out"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="btn-icon" onClick={() => openEditModal(product)} style={{ background: "#f1f5f9", color: "#64748b", borderRadius: "8px" }}>
                          ✏️
                        </button>
                        <button className="btn-icon btn-delete" onClick={() => handleDeleteProduct(product._id)} style={{ background: "#fee2e2", color: "#ef4444", borderRadius: "8px" }}>
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && !loading && (
               <div style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                 No active products. Launch your first design today!
               </div>
            )}
          </div>
        </div>
      ) : (
        /* Orders Tab */
        <div className="card animate-fade-in" style={{ animationDelay: ".1s" }}>
          <div className="card-header">
            <h2>Recent Orders</h2>
            <span className="item-count">{orders.length} orders found</span>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Shipping Address</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td style={{ fontSize: '0.85rem', fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>{order.user?.username || "Guest"}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{order.user?.email || "-"}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>
                        {order.orderItems.map((item, idx) => (
                          <div key={idx}>{item.name} x{item.quantity}</div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', maxWidth: '200px', whiteSpace: 'normal', lineHeight: 1.4 }}>
                        {order.shippingAddress?.address}, {order.shippingAddress?.city} {order.shippingAddress?.postalCode}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>฿{order.totalPrice?.toLocaleString()}</td>
                    <td>
                      <span className="status-badge" style={{ background: '#dcfce7', color: '#166534' }}>Confirmed</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
               <div style={{ padding: '64px', textAlign: 'center', color: 'var(--text-muted)' }}>
                 Waiting for your first sale. Keep branding!
               </div>
            )}
          </div>
        </div>
      )}

      {/* Create Shop Modal */}
      <Modal isOpen={showCreateShop} onClose={() => setShowCreateShop(false)} title="Create New Shop">
        <form onSubmit={handleCreateShop}>
          <div className="form-group">
            <label>Shop Name</label>
            <input className="form-input" placeholder="Enter shop name" value={shopForm.name}
              onChange={(e) => setShopForm({ ...shopForm, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select className="form-input" value={shopForm.category}
              onChange={(e) => setShopForm({ ...shopForm, category: e.target.value })} required>
              <option value="">Select category</option>
              <option value="Fashion">Fashion</option>
              <option value="Electronics">Electronics</option>
              <option value="Food">Food & Beverage</option>
            </select>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-input form-textarea" placeholder="Describe your shop"
              value={shopForm.description}
              onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-teal btn-block">Create Shop</button>
        </form>
      </Modal>

      {/* Add Product Modal */}
      <Modal isOpen={showAddProduct} onClose={() => setShowAddProduct(false)} title="Add New Product">
        <form onSubmit={handleAddProduct}>
          <div className="form-group">
            <label>Product Image Preview</label>
            <div style={{ marginBottom: '12px', border: '1px dashed var(--border)', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
              {productForm.imagePreview ? (
                <img src={productForm.imagePreview} alt="Preview" style={{ maxHeight: '120px', borderRadius: '4px', objectFit: 'contain' }} />
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No image selected</p>
              )}
            </div>
            <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, setProductForm)} className="form-input" style={{ padding: '8px 4px' }} />
          </div>
          <div className="form-group">
            <label>Product Name</label>
            <input className="form-input" placeholder="Enter product name" value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select className="form-input" value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} required>
              <option value="">Select a category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price (฿)</label>
              <input type="number" min="0" className="form-input" placeholder="0" value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input type="number" min="0" className="form-input" placeholder="0" value={productForm.stock}
                onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-input form-textarea" placeholder="Describe your product"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-teal btn-block">Add Product</button>
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal isOpen={!!showEditProduct} onClose={() => setShowEditProduct(null)} title="Edit Product">
        <form onSubmit={handleEditProduct}>
          <div className="form-group">
            <label>Product Image Preview</label>
            <div style={{ marginBottom: '12px', border: '1px dashed var(--border)', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
              {editForm.imagePreview ? (
                <img src={editForm.imagePreview} alt="Preview" style={{ maxHeight: '120px', borderRadius: '4px', objectFit: 'contain' }} />
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No image available</p>
              )}
            </div>
            <input type="file" accept="image/*" onChange={(e) => handleImageChange(e, setEditForm)} className="form-input" style={{ padding: '8px 4px' }} />
          </div>
          <div className="form-group">
            <label>Product Name</label>
            <input className="form-input" placeholder="Enter product name" value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select className="form-input" value={editForm.category}
              onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} required>
              <option value="">Select a category</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price (฿)</label>
              <input type="number" min="0" className="form-input" placeholder="0" value={editForm.price}
                onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input type="number" min="0" className="form-input" placeholder="0" value={editForm.stock}
                onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="form-input form-textarea" placeholder="Describe your product"
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-teal btn-block">Save Changes</button>
        </form>
      </Modal>
    </div>
  );
}
