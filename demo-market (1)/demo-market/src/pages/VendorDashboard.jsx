import { useState } from "react";
import { mockVendorProducts, mockDashboardStats } from "../data/mockData";
import Modal from "../components/Modal";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

// TODO (ฟลุ๊ค - Frontend):
// 1. ดึงข้อมูลสินค้าเฉพาะของ Vendor คนนี้มาแสดงตอนเริ่มต้น (ใช้ useEffect และ fetch)
//    - URL: \`GET /api/products?vendor=\${user._id}\` (พลชต้องเตรียม Query params นี้ให้ฟลุ๊คด้วย)
// 2. ลบ mockVendorProducts ทิ้ง เปลี่ยนเป็นรับค่าจาก API แทน

export default function VendorDashboard() {
  const [products, setProducts] = useState(mockVendorProducts); // TODO (ฟลุ๊ค): เปลี่ยนเป็น useState([])
  const [stats] = useState(mockDashboardStats); // TODO (ฟลุ๊ค): ควรมี API ขอ stats สรุปยอดขาย
  const [showCreateShop, setShowCreateShop] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toasts, addToast } = useToast();

  const [shopForm, setShopForm] = useState({ name: "", category: "", description: "" });
  const [productForm, setProductForm] = useState({ name: "", price: "", stock: "", description: "" });

  const handleCreateShop = (e) => {
    e.preventDefault();
    setLoading(true);
    console.log("🏪 Creating shop:", shopForm);
    setTimeout(() => {
      setLoading(false);
      setShowCreateShop(false);
      setShopForm({ name: "", category: "", description: "" });
      addToast("Shop created successfully! 🎉");
      console.log("✅ Create shop success");
    }, 1500);
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    setLoading(true);
    // TODO (ฟลุ๊ค - Frontend):
    // 1. นำข้อมูล productForm ยิง API เพื่อเพิ่มสินค้าใหม่ลง DB เหมือนในหน้า Admin 
    //    - URL: \`POST /api/products\`
    //    - Body: \`JSON.stringify({ ...productForm, vendor: user._id, category: selectedCategoryId })\`
    //    (ต้องทำ Dropdown เลือกหมวดหมู่เหมือนหน้า Admin Panel ด้วย)
    // 2. รับผลลัพธ์มาอัปเดตใส่ state products
    console.log("📦 Adding product:", productForm);
    setTimeout(() => {
      const newProduct = {
        id: Date.now(),
        name: productForm.name,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        status: "active",
        sales: 0,
      };
      setProducts((prev) => [newProduct, ...prev]);
      setLoading(false);
      setShowAddProduct(false);
      setProductForm({ name: "", price: "", stock: "", description: "" });
      addToast("Product added successfully! 📦");
      console.log("✅ Create product success:", newProduct);
    }, 1500);
  };

  const handleDeleteProduct = (id) => {
    // TODO (ฟลุ๊ค - Frontend):
    // 1. เมื่อกดยืนยันลบ ให้ยิง API ลบสินค้านั้นออกจาก DB ก่อนอัปเดต state เหมือนที่ทำใน Admin Panel
    //    - URL: \`DELETE /api/products/\${id}\`
    console.log("🗑️ Deleting product:", id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    addToast("Product deleted");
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
            <span className="stat-value">{stats.totalProducts}</span>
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
                <th>Sales</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="font-medium">{product.name}</td>
                  <td>฿{product.price.toLocaleString()}</td>
                  <td>{product.stock}</td>
                  <td>
                    <span className={`status-badge ${product.status === "active" ? "status-active" : "status-inactive"}`}>
                      {product.status === "active" ? "Active" : "Out of Stock"}
                    </span>
                  </td>
                  <td>{product.sales}</td>
                  <td>
                    <button className="btn-icon btn-delete" onClick={() => handleDeleteProduct(product.id)}>
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
              <option value="Health">Health & Beauty</option>
              <option value="Home">Home & Living</option>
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
            <label>Product Name</label>
            <input className="form-input" placeholder="Enter product name" value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price (฿)</label>
              <input type="number" className="form-input" placeholder="0" value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input type="number" className="form-input" placeholder="0" value={productForm.stock}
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
    </div>
  );
}
