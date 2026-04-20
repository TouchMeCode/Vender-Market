import { useState, useEffect } from "react";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("users");
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'customer' });
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', stock: '', vendor: '', category: '' });
  const { toasts, addToast } = useToast();

  const API_URL = import.meta.env.VITE_API_URL || "/api";

  // ========== FETCH ==========
  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_URL}/users`);
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      addToast("Backend not connected. Using local mock users.", "info");
      setUsers([
        { _id: "u1", username: "Admin Demo", email: "admin@test.com", role: "admin" },
        { _id: "u2", username: "Vendor Demo", email: "vendor@test.com", role: "vendor" },
        { _id: "u3", username: "Customer Demo", email: "customer@test.com", role: "customer" }
      ]);
    }
  };

  const fetchProducts = async () => {
    try {
      const [prodRes, catRes, vendorRes] = await Promise.all([
        fetch(`${API_URL}/products`),
        fetch(`${API_URL}/products/categories`),
        fetch(`${API_URL}/products/vendors`)
      ]);
      if (!prodRes.ok) throw new Error("Fetch failed");
      setProducts(await prodRes.json());
      setCategories(await catRes.json());
      setVendors(await vendorRes.json());
    } catch (err) {
      addToast("Backend not connected. Using local mock products.", "info");
      setProducts([
        { _id: "p1", name: "Mock Laptop", price: 25000, stock: 15, category: { name: "Electronics" }, vendor: { username: "Vendor Demo" } },
        { _id: "p2", name: "Mock T-Shirt", price: 350, stock: 50, category: { name: "Fashion" }, vendor: { username: "Vendor Demo" } }
      ]);
      setCategories([{ _id: "c1", name: "Electronics" }, { _id: "c2", name: "Fashion" }]);
      setVendors([{ _id: "u2", username: "Vendor Demo" }]);
    }
  };

  useEffect(() => {
    setLoading(true);
    if (activeTab === "users") {
      fetchUsers().finally(() => setLoading(false));
    } else {
      fetchProducts().finally(() => setLoading(false));
    }
  }, [activeTab]);

  // ========== USER ACTIONS ==========
  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newUser.username || !newUser.email || !newUser.password) {
      addToast("Please fill all fields", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser)
      });
      if (res.ok) {
        const created = await res.json();
        setUsers([created, ...users]);
        setNewUser({ username: '', email: '', password: '', role: 'customer' });
        addToast("User added successfully! 🎉");
      } else {
        const err = await res.json();
        addToast(`Failed: ${err.message}`, "error");
      }
    } catch {
      // Mock action on fail
      const created = { ...newUser, _id: Date.now().toString() };
      setUsers([created, ...users]);
      setNewUser({ username: '', email: '', password: '', role: 'customer' });
      addToast("User added locally (Mock)! 🎉");
    } finally { setLoading(false); }
  };

  const handleRoleChange = async (userId, newRole) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers(users.map(u => u._id === userId ? updated : u));
        addToast("Role updated via API! ✅");
      } else { throw new Error("API failed"); }
    } catch {
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      addToast("Role updated locally! ✅");
    } finally { setLoading(false); }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!confirm(`Are you sure you want to delete "${username}"?`)) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter(u => u._id !== userId));
        addToast(`User "${username}" deleted from DB 🗑️`);
      } else { throw new Error("API failed"); }
    } catch {
      setUsers(users.filter(u => u._id !== userId));
      addToast(`User "${username}" deleted locally 🗑️`);
    } finally { setLoading(false); }
  };

  // ========== PRODUCT ACTIONS ==========
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.vendor || !newProduct.category) {
      addToast("Please fill required fields", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProduct,
          price: Number(newProduct.price),
          stock: Number(newProduct.stock) || 0
        })
      });
      if (res.ok) {
        const created = await res.json();
        setProducts([created, ...products]);
        setNewProduct({ name: '', description: '', price: '', stock: '', vendor: '', category: '' });
        addToast("Product added to DB! 📦");
      } else {
        const err = await res.json();
        addToast(`Failed: ${err.message}`, "error");
      }
    } catch {
      const created = {
        ...newProduct,
        _id: Date.now().toString(),
        price: Number(newProduct.price),
        stock: Number(newProduct.stock) || 0,
        category: categories.find(c => c._id === newProduct.category),
        vendor: vendors.find(v => v._id === newProduct.vendor)
      };
      setProducts([created, ...products]);
      setNewProduct({ name: '', description: '', price: '', stock: '', vendor: '', category: '' });
      addToast("Product added locally! 📦");
    } finally { setLoading(false); }
  };

  const handleStockChange = async (productId, currentStock, change) => {
    const newStock = currentStock + change;
    if (newStock < 0) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/products/${productId}/stock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: newStock }),
      });
      if (res.ok) {
        const updated = await res.json();
        setProducts(products.map(p => p._id === productId ? updated : p));
        addToast("Stock updated on API! 📦");
      } else { throw new Error("API failed"); }
    } catch {
      setProducts(products.map(p => p._id === productId ? { ...p, stock: newStock } : p));
      addToast("Stock updated locally! 📦");
    } finally { setLoading(false); }
  };

  const handleDeleteProduct = async (productId, productName) => {
    if (!confirm(`Are you sure you want to delete product "${productName}"?`)) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/products/${productId}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(products.filter(p => p._id !== productId));
        addToast(`Product "${productName}" deleted from DB 🗑️`);
      } else { throw new Error("API failed"); }
    } catch {
      setProducts(products.filter(p => p._id !== productId));
      addToast(`Product "${productName}" deleted locally 🗑️`);
    } finally { setLoading(false); }
  };

  // ========== RENDER ==========
  return (
    <div className="page-container">
      {loading && <Spinner text="Loading..." />}
      <ToastContainer toasts={toasts} />

      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Admin Management</h1>
          <p className="page-subtitle">Real-time database management — เพิ่ม/ลบ/แก้ไข ลงใน MongoDB โดยตรง</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button
          onClick={() => setActiveTab("users")}
          className={`btn ${activeTab === "users" ? "btn-teal" : ""}`}
          style={{ padding: '10px 20px' }}
        >
          👤 Manage Users
        </button>
        <button
          onClick={() => setActiveTab("products")}
          className={`btn ${activeTab === "products" ? "btn-teal" : ""}`}
          style={{ padding: '10px 20px' }}
        >
          📦 Manage Products & Stock
        </button>
      </div>

      {/* ==================== USERS TAB ==================== */}
      {activeTab === "users" && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Add User Form */}
          <div className="card animate-fade-in">
            <div className="card-header" style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2>➕ Add New User</h2>
            </div>
            <form onSubmit={handleAddUser} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}>
                <label>Username</label>
                <input type="text" className="form-input" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} placeholder="ชื่อผู้ใช้" required />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}>
                <label>Email</label>
                <input type="email" className="form-input" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="email@test.com" required />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}>
                <label>Password</label>
                <input type="password" className="form-input" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="******" required />
              </div>
              <div className="form-group" style={{ flex: '0 0 140px', marginBottom: 0 }}>
                <label>Role</label>
                <select className="form-input" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                  <option value="customer">Customer</option>
                  <option value="vendor">Vendor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button type="submit" className="btn btn-teal" style={{ height: '42px', padding: '0 24px' }}>Add User</button>
            </form>
          </div>

          {/* User Table */}
          <div className="card animate-fade-in">
            <div className="card-header" style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2>👤 User Roles</h2>
              <span className="item-count">{users.length} users</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                    <th style={{ padding: '12px' }}>Username</th>
                    <th style={{ padding: '12px' }}>Email</th>
                    <th style={{ padding: '12px' }}>Role</th>
                    <th style={{ padding: '12px' }}>Change Role</th>
                    <th style={{ padding: '12px', width: '80px' }}>Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{user.username}</td>
                      <td style={{ padding: '12px', color: '#666' }}>{user.email}</td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
                          background: user.role === 'admin' ? '#ffe0e0' : user.role === 'vendor' ? '#dbeafe' : '#dcfce7',
                          color: user.role === 'admin' ? '#dc2626' : user.role === 'vendor' ? '#2563eb' : '#16a34a'
                        }}>
                          {user.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {['customer', 'vendor', 'admin'].map(role => (
                            <button key={role} onClick={() => handleRoleChange(user._id, role)} disabled={user.role === role}
                              style={{
                                padding: '4px 10px', fontSize: '0.75rem', borderRadius: '6px', cursor: user.role === role ? 'not-allowed' : 'pointer',
                                border: '1px solid', opacity: user.role === role ? 0.4 : 1,
                                borderColor: user.role === role ? '#ccc' : '#14b8a6', color: user.role === role ? '#999' : '#14b8a6',
                                background: 'transparent'
                              }}
                            >
                              {role}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <button onClick={() => handleDeleteUser(user._id, user.username)}
                          style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== PRODUCTS TAB ==================== */}
      {activeTab === "products" && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Add Product Form */}
          <div className="card animate-fade-in">
            <div className="card-header" style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2>➕ Add New Product</h2>
            </div>
            <form onSubmit={handleAddProduct} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}>
                <label>Product Name *</label>
                <input type="text" className="form-input" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} placeholder="ชื่อสินค้า" required />
              </div>
              <div className="form-group" style={{ flex: 1, minWidth: '180px', marginBottom: 0 }}>
                <label>Description</label>
                <input type="text" className="form-input" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} placeholder="รายละเอียด" />
              </div>
              <div className="form-group" style={{ flex: '0 0 120px', marginBottom: 0 }}>
                <label>Price *</label>
                <input type="number" className="form-input" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} placeholder="0" min="0" required />
              </div>
              <div className="form-group" style={{ flex: '0 0 100px', marginBottom: 0 }}>
                <label>Stock</label>
                <input type="number" className="form-input" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} placeholder="0" min="0" />
              </div>
              <div className="form-group" style={{ flex: '0 0 160px', marginBottom: 0 }}>
                <label>Vendor *</label>
                <select className="form-input" value={newProduct.vendor} onChange={e => setNewProduct({...newProduct, vendor: e.target.value})} required>
                  <option value="">-- เลือก Vendor --</option>
                  {vendors.map(v => <option key={v._id} value={v._id}>{v.username}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ flex: '0 0 160px', marginBottom: 0 }}>
                <label>Category *</label>
                <select className="form-input" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} required>
                  <option value="">-- เลือก Category --</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn-teal" style={{ height: '42px', padding: '0 24px' }}>Add Product</button>
            </form>
          </div>

          {/* Product Table */}
          <div className="card animate-fade-in">
            <div className="card-header" style={{ borderBottom: '1px solid #e0e0e0', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2>📦 Product Stock</h2>
              <span className="item-count">{products.length} products</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                    <th style={{ padding: '12px' }}>Product</th>
                    <th style={{ padding: '12px' }}>Vendor</th>
                    <th style={{ padding: '12px' }}>Category</th>
                    <th style={{ padding: '12px' }}>Price</th>
                    <th style={{ padding: '12px', textAlign: 'center' }}>Stock</th>
                    <th style={{ padding: '12px' }}>Adjust</th>
                    <th style={{ padding: '12px', width: '80px' }}>Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product._id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px', fontWeight: 600 }}>{product.name}</td>
                      <td style={{ padding: '12px', color: '#666' }}>{product.vendor?.username || 'N/A'}</td>
                      <td style={{ padding: '12px', color: '#666' }}>{product.category?.name || 'N/A'}</td>
                      <td style={{ padding: '12px', fontWeight: 600, color: '#14b8a6' }}>฿{product.price?.toLocaleString()}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{ fontWeight: 700, color: product.stock <= 0 ? '#dc2626' : product.stock < 10 ? '#f59e0b' : '#16a34a' }}>
                          {product.stock}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <button onClick={() => handleStockChange(product._id, product.stock, -1)} disabled={product.stock <= 0}
                            style={{ width: '32px', height: '32px', border: 'none', borderRadius: '6px', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}>-</button>
                          <button onClick={() => handleStockChange(product._id, product.stock, 1)}
                            style={{ width: '32px', height: '32px', border: 'none', borderRadius: '6px', background: '#dcfce7', color: '#16a34a', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}>+</button>
                          <button onClick={() => handleStockChange(product._id, product.stock, 10)}
                            style={{ height: '32px', border: 'none', borderRadius: '6px', background: '#dbeafe', color: '#2563eb', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem', padding: '0 10px' }}>+10</button>
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <button onClick={() => handleDeleteProduct(product._id, product.name)}
                          style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
