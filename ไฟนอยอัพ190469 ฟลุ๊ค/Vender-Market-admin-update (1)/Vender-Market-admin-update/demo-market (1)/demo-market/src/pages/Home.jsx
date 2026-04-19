import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";
import { useLanguage } from "../context/LanguageContext";

export default function Home() {
  const { t } = useLanguage();
  const [realProducts, setRealProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeSubCategory, setActiveSubCategory] = useState("All");
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vendorhub_wishlist')) || []; }
    catch { return []; }
  });
  
  const { addToCart, count } = useCart();
  const { toasts, addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/api/products')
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

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat.toLowerCase() === "all" ? "All" : cat);
    setActiveSubCategory("All");
  };

  const getSubcategories = () => {
    if (activeCategory.toLowerCase() === "men" || activeCategory.toLowerCase() === "women") {
      return ["All", "Shirts", "Pants"];
    }
    if (activeCategory.toLowerCase() === "accessories") {
      return ["All", "Watches", "Necklaces", "Hats"];
    }
    return [];
  };

  const subcats = getSubcategories();

  const filtered = realProducts.filter((p) => {
    const nameMatch = p.name.toLowerCase();
    const descMatch = p.description.toLowerCase();
    
    const matchSearch =
      nameMatch.includes(search.toLowerCase()) ||
      descMatch.includes(search.toLowerCase());
    const catName = p.category?.name || "Uncategorized";
    const matchCategory = activeCategory === "All" || catName.toLowerCase() === activeCategory.toLowerCase();
    const matchPrice = !maxPrice || p.price <= parseFloat(maxPrice);
    
    let matchSub = true;
    if (activeSubCategory !== "All") {
       const subKeywords = {
         "Shirts": ["เสื้อ", "shirt", "t-shirt"],
         "Pants": ["กางเกง", "pant", "jeans", "trouser"],
         "Watches": ["นาฬิกา", "watch"],
         "Necklaces": ["สร้อย", "necklace"],
         "Hats": ["หมวก", "hat", "cap"]
       };
       const keywords = subKeywords[activeSubCategory] || [];
       matchSub = keywords.some(k => nameMatch.includes(k) || descMatch.includes(k));
    }
    
    return matchSearch && matchCategory && matchPrice && matchSub;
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
      {loading && <Spinner text={t("Loading products...")} />}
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
          <h1 className="hero-title">{t("Discover amazing products.")}<br/>{t("Find exciting goods.")}</h1>

          <form className="hero-search" onSubmit={handleSearch}>
            <span className="hero-search-icon">🔍</span>
            <input
              type="text"
              placeholder={t("What are you looking for?")}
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
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listed Recently Section */}
      <div className="section-header animate-fade-in" style={{ animationDelay: ".1s" }}>
        <h2 className="section-title">{t("Listed recently")}</h2>
        <div className="section-nav">
          <button className="section-nav-btn">‹</button>
          <button className="section-nav-btn">›</button>
        </div>
      </div>

      {/* Category Filter and Controls as requested */}
      <div className="section-header animate-fade-in" style={{ animationDelay: ".12s", flexDirection: 'column', alignItems: 'flex-start', gap: '15px' }}>
        <div className="category-filter">
          {["All", "Men", "Women", "Shoes", "Accessories"].map((cat) => (
            <button
              key={cat}
              className={activeCategory.toLowerCase() === cat.toLowerCase() ? "active" : ""}
              onClick={() => handleCategoryChange(cat)}
            >
              {t(cat)}
            </button>
          ))}
        </div>
        
        {subcats.length > 0 && (
          <div className="category-filter" style={{ marginTop: '-10px', gap: '8px' }}>
            {subcats.map((subcat) => (
              <button
                key={subcat}
                className={activeSubCategory === subcat ? "active" : ""}
                onClick={() => setActiveSubCategory(subcat)}
                style={{
                  padding: '6px 12px', 
                  fontSize: '0.85rem', 
                  background: activeSubCategory === subcat ? 'black' : '#eee', 
                  color: activeSubCategory === subcat ? 'white' : '#333'
                }}
              >
                {t(subcat)}
              </button>
            ))}
          </div>
        )}

        <div className="controls">
          <input 
            type="text" 
            id="search" 
            placeholder={t("ค้นหา...")} 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input 
            type="number" 
            id="maxPrice" 
            placeholder={t("ราคาสูงสุด")} 
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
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
              <h3 className="product-name">{product.name}</h3>
              <p className="product-desc">{product.description}</p>
              <div className="product-footer">
                <span className="product-price">฿{product.price.toLocaleString()}</span>
                <button
                  className="btn-add-cart"
                  onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                >
                  {t("Add to Cart")}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <h3>{t("No products found")}</h3>
          <p>{t("Try adjusting your search or filter")}</p>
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
            🛒 {t("Checkout")} ({count})
          </button>
        </div>
      )}
    </div>
  );
}
