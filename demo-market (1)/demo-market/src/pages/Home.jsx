import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { mockProducts } from "../data/mockData";
import { useCart } from "../context/CartContext";
import ToastContainer, { useToast } from "../components/Toast";

const categories = ["All", ...new Set(mockProducts.map((p) => p.category))];

// TODO (ฟลุ๊ค - Frontend):
// 1. สร้าง state สำหรับเก็บข้อมูลสินค้าจริง: const [realProducts, setRealProducts] = useState([]);
// 2. ใช้ useEffect ดึงข้อมูลสินค้าจาก API: fetch('http://localhost:5000/api/products')
// 3. นำข้อมูลที่ได้มาเก็บใน realProducts แทนการใช้ mockProducts ด้านล่างนี้
// 4. แก้ไขการแสดงผลรูปภาพและข้อมูลให้ตรงกับ schema ของ Product (เช่น product.category.name)

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { addToCart, count } = useCart();
  const { toasts, addToast } = useToast();
  const navigate = useNavigate();

  // TODO (ฟลุ๊ค - Frontend): เปลี่ยน mockProducts เป็น realProducts หลังจากดึงข้อมูลสำเร็จ
  const filtered = mockProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === "All" || p.category === activeCategory;
    return matchSearch && matchCategory;
  });

  const handleAddToCart = (product) => {
    addToCart(product);
    addToast(`"${product.name}" added to cart!`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    console.log("🔍 Search:", search);
  };

  return (
    <div className="page-container">
      <ToastContainer toasts={toasts} />

      {/* Hero Section — Sellerlist style */}
      <div className="hero-section animate-fade-in">
        <img
          src="/images/hero.png"
          alt="Marketplace"
          className="hero-image"
        />
        <div className="hero-overlay">
          <h1 className="hero-title">Discover amazing products.<br/>Find exciting goods.</h1>

          <form className="hero-search" onSubmit={handleSearch}>
            <span className="hero-search-icon">🔍</span>
            <input
              type="text"
              placeholder="What are you looking for?"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="hero-search-btn">→</button>
          </form>

          <div className="hero-tags">
            {categories.filter(c => c !== "All").map((cat) => (
              <button
                key={cat}
                className={`hero-tag ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(activeCategory === cat ? "All" : cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listed Recently Section */}
      <div className="section-header animate-fade-in" style={{ animationDelay: ".1s" }}>
        <h2 className="section-title">Listed recently</h2>
        <div className="section-nav">
          <button className="section-nav-btn">‹</button>
          <button className="section-nav-btn">›</button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="search-filter-bar animate-fade-in" style={{ animationDelay: ".12s" }}>
        <div className="category-filters">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="product-grid">
        {filtered.map((product, i) => (
          <div
            key={product.id}
            className="product-card animate-fade-in"
            style={{ animationDelay: `${0.05 * i}s` }}
          >
            <div className="product-image-wrapper">
              <img src={product.image} alt={product.name} className="product-image" />
              <button className="product-heart" onClick={() => addToast("Added to wishlist ❤️")}>
                ♡
              </button>
            </div>
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-desc">{product.description}</p>
              <div className="product-footer">
                <span className="product-price">฿{product.price.toLocaleString()}</span>
                <button
                  className="btn-add-cart"
                  onClick={() => handleAddToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <h3>No products found</h3>
          <p>Try adjusting your search or filter</p>
        </div>
      )}

      {/* Floating checkout button */}
      {count > 0 && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 50,
          animation: "scaleIn 0.3s ease both"
        }}>
          <button className="btn btn-teal btn-lg" onClick={() => navigate("/checkout")}
            style={{ boxShadow: "0 4px 20px rgba(91, 188, 180, 0.4)", borderRadius: "var(--radius-full)" }}>
            🛒 Checkout ({count})
          </button>
        </div>
      )}
    </div>
  );
}
