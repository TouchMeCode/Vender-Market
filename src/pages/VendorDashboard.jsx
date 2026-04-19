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
  const [showCreateShop, setShowCreateShop] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast } = useToast();

  const [shopForm, setShopForm] = useState({ name: "", category: "", description: "" });
  const [productForm, setProductForm] = useState({ name: "", price: "", stock: "", description: "", category: "", imagePreview: null });
  const [editForm, setEditForm] = useState({ id: null, name: "", price: "", stock: "", description: "", status: "", imagePreview: null });

  useEffect(() => {
    setLoading(true);
    // Fetch products and categories
    Promise.all([
      fetch('http://localhost:5000/api/products').then(r => r.json()).catch(() => []),
      fetch('http://localhost:5000/api/products/categories').then(r => r.json()).catch(() => [])
    ])
    .then(([allProducts, cats]) => {
      // Filter for this vendor
      const myProducts = allProducts.filter(p => p.vendor?._id === user?.id || p.vendor?.email === user?.email);
      setProducts(myProducts);
      setCategories(cats);
    })
    .catch(err => {
      console.error(err);
      addToast("Failed to load dashboard data");
    })
    .finally(() => {
      setLoading(false);
    });
  }, [user]);

  const handleImageChange = (e, setForm) => {
    const file = e.target.files[0];
    if (file) {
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
      addToast("Shop created successfully! 🎉");
    }, 1500);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
      console.warn("API Add Failed, using Mock addition", err);
      // Fallback
      const newProduct = {
        _id: Date.now().toString(),
        name: productForm.name,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        status: "active",
        sales: 0,
        images: productForm.imagePreview ? [productForm.imagePreview] : ['https://via.placeholder.com/300']
      };
      setProducts((prev) => [newProduct, ...prev]);
      addToast("Product added (Local mock) 📦");
      setShowAddProduct(false);
      setProductForm({ name: "", price: "", stock: "", description: "", category: "", imagePreview: null });
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setProducts((prev) => prev.map(p => p._id === editForm.id ? { 
        ...p, 
        name: editForm.name,
        price: Number(editForm.price), 
        stock: Number(editForm.stock),
        description: editForm.description,
        images: editForm.imagePreview ? [editForm.imagePreview] : p.images
      } : p));
      setLoading(false);
      setShowEditProduct(null);
      addToast("Product updated successfully! ✏️");
    }, 1000);
  };

  const openEditModal = (product) => {
    setEditForm({ 
      id: product._id, 
      name: product.name, 
      price: product.price, 
      stock: product.stock, 
      description: product.description,
      status: product.stock > 0 ? "active" : "inactive",
      imagePreview: product.images?.[0] || null
    });
    setShowEditProduct(product._id);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setLoading(true);
    try {
      await fetch(`http://localhost:5000/api/products/${id}`, { method: 'DELETE' });
      setProducts((prev) => prev.filter((p) => p._id !== id));
      addToast("Product deleted 🗑️");
    } catch(err) {
      setProducts((prev) => prev.filter((p) => p._id !== id));
      addToast("Product deleted (local) 🗑️");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      {loading && <Spinner text="Processing..." />}
      <ToastContainer toasts={toasts} />

      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Vendor Dashboard</h1>
          <p className="page-subtitle">Manage your shop and products</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => setShowCreateShop(true)}>
            🏪 Create Shop
          </button>
          <button className="btn btn-teal" onClick={() => setShowAddProduct(true)}>
            + Add Product
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid animate-fade-in">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <span className="stat-value">{products.length}</span>
            <span className="stat-label">Products</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🛒</div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalOrders}</span>
            <span className="stat-label">Orders</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <span className="stat-value">฿{stats.totalRevenue.toLocaleString()}</span>
            <span className="stat-label">Revenue</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <span className="stat-value">{stats.pendingOrders}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="card animate-fade-in" style={{ animationDelay: ".1s" }}>
        <div className="card-header">
          <h2>Your Products</h2>
          <span className="item-count">{products.length} items</span>
        </div>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td className="font-medium" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={product.images?.[0] || 'https://via.placeholder.com/40'} alt={product.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                    {product.name}
                  </td>
                  <td>฿{product.price.toLocaleString()}</td>
                  <td>{product.stock}</td>
                  <td>
                    <span className={`status-badge ${product.stock > 0 ? "status-active" : "status-inactive"}`}>
                      {product.stock > 0 ? "Active" : "Out of Stock"}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button className="btn-icon" onClick={() => openEditModal(product)} style={{ background: "#e0f2fe", color: "#0284c7", borderRadius: "6px" }}>
                        ✏️
                      </button>
                      <button className="btn-icon btn-delete" onClick={() => handleDeleteProduct(product._id)} style={{ background: "#fee2e2", color: "#dc2626", borderRadius: "6px" }}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && !loading && (
             <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
               You have no products. Click "+ Add Product" to get started!
             </div>
          )}
        </div>
      </div>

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
