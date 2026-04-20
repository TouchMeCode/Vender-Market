import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";
import { useLanguage } from "../context/LanguageContext";

export default function Home() {
  const [realProducts, setRealProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vendorhub_wishlist')) || []; }
    catch { return []; }
  });
  
  const { addToCart, count } = useCart();
  const { toasts, addToast } = useToast();
  const { language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL}/products`)
      .then(res => {
        if(!res.ok) throw new Error("Failed to fetch products");
        return res.json();
      })
      .then(data => {
        setRealProducts(data);
        const derivedCategories = ["All", ...new Set(data.map(p => p.category?.name || "Uncategorized"))];
        setCategories(derivedCategories);
      })
      .catch(err => {
        console.error("API error:", err);
        addToast("Error loading products");
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleWishlist = (id) => {
    setWishlist(prev => {
      const newWishlist = prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id];
      localStorage.setItem('vendorhub_wishlist', JSON.stringify(newWishlist));
      if (!prev.includes(id)) addToast("Added to wishlist ❤️");
      return newWishlist;
    });
  };

  const filtered = realProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const catName = p.category?.name || "Uncategorized";
    const matchCategory = activeCategory === "All" || catName === activeCategory;
    return matchSearch && matchCategory;
  });

  const handleAddToCart = (product) => {
    addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || 'https://via.placeholder.com/300',
    });
    addToast(`"${product.name}" added to cart!`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
  };

  return (
    <div className="page-container">
      {loading && <Spinner text={language === 'th' ? "กำลังโหลดสินค้า..." : "Loading products..."} />}
      <ToastContainer toasts={toasts} />

      {/* Hero Section — Sellerlist style */}
      <div className="hero-section animate-fade-in">
        <img
          src="/images/hero.png"
          alt="Marketplace"
          className="hero-image"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1200' }}
        />
        <div className="hero-overlay">
          <h1 className="hero-title">
            {language === 'th' ? "ค้นพบสินค้าสุดทึ่ง" : "Discover amazing products."}
            <br/>
            {language === 'th' ? "และของน่าสนใจมากมาย" : "Find exciting goods."}
          </h1>

          <form className="hero-search" onSubmit={handleSearch}>
            <span className="hero-search-icon">🔍</span>
            <input
              type="text"
              placeholder={language === 'th' ? "คุณกำลังมองหาอะไรอยู่?" : "What are you looking for?"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="hero-search-btn">→</button>
          </form>

          <div className="hero-tags">
            {categories.filter(c => c !== "All" && c !== "Uncategorized").slice(0, 5).map((cat) => (
              <button
                key={cat}
                className={`hero-tag ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(activeCategory === cat ? "All" : cat)}
              >
                {cat === "All" && language === 'th' ? "ทั้งหมด" : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listed Recently Section */}
      <div className="section-header animate-fade-in" style={{ animationDelay: ".1s" }}>
        <h2 className="section-title">{language === 'th' ? 'ลงประกาศล่าสุด' : 'Listed recently'}</h2>
        <div className="section-nav">
          <button className="section-nav-btn">‹</button>
          <button className="section-nav-btn">›</button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="search-filter-bar animate-fade-in" style={{ animationDelay: ".12s" }}>
        <div className="category-filters">
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === "All" && language === 'th' ? "ทั้งหมด" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="product-grid">
        {filtered.map((product, i) => (
          <div
            key={product._id}
            className="product-card animate-fade-in"
            style={{ animationDelay: `${0.05 * i}s` }}
            onClick={() => navigate(`/products/${product._id}`)}
          >
            <div className="product-image-wrapper">
              <img 
                src={product.images?.[0] || 'https://via.placeholder.com/300'} 
                alt={product.name} 
                className="product-image" 
              />
              <button 
                className={`product-heart ${wishlist.includes(product._id) ? 'active' : ''}`} 
                onClick={(e) => { e.stopPropagation(); toggleWishlist(product._id); }}
                style={{ color: wishlist.includes(product._id) ? '#EF4444' : 'inherit' }}
              >
                {wishlist.includes(product._id) ? '♥' : '♡'}
              </button>
            </div>
            <div className="product-info">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 className="product-name">{product.name}</h3>
                {product.stock < 10 && (
                  <span className="elite-badge badge-low-stock" style={{ fontSize: '0.6rem' }}>
                    Only {product.stock}
                  </span>
                )}
              </div>
              <p className="product-desc">{product.description}</p>
              <div className="sold-by-brand">
                <span>Sold by</span>
                <span className="brand-link">{product.vendor?.username || "FashionHub"}</span>
              </div>
              <div className="product-footer" style={{ marginTop: '12px' }}>
                <span className="product-price">฿{product.price.toLocaleString()}</span>
                <button
                  className="btn-add-cart"
                  onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                >
                  {language === 'th' ? 'หยิบใส่ตะกร้า' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <h3>{language === 'th' ? 'ไม่พบสินค้า' : 'No products found'}</h3>
          <p>{language === 'th' ? 'ลองปรับการค้นหาหรือตัวกรองของคุณ' : 'Try adjusting your search or filter'}</p>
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
            🛒 {language === 'th' ? 'ชำระเงิน' : 'Checkout'} ({count})
          </button>
        </div>
      )}
    </div>
  );
}
