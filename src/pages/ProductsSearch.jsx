import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { ShoppingCart, ShieldCheck } from 'lucide-react';
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";
import { mockProducts } from "../data/mockData";

const API_URL = import.meta.env.VITE_API_URL;

const getProductId = (product) => product._id || product.id;

const getCategoryName = (product) => {
  if (typeof product.category === "string") return product.category;
  return product.category?.name || "Uncategorized";
};

const getVendorName = (vendor) => {
  if (!vendor) return "Elite Designer";
  return typeof vendor === "string" ? vendor : vendor.username || "Elite Designer";
};

const getProductImage = (product) => {
  const imagePath = product.images?.[0] || product.image;
  if (!imagePath) return `${import.meta.env.BASE_URL}images/hero.png`;
  if (imagePath.startsWith("http")) return imagePath;
  if (imagePath.startsWith("/images/")) return `${import.meta.env.BASE_URL}${imagePath.slice(1)}`;
  if (API_URL) return `${API_URL.replace("/api", "")}${imagePath}`;
  return `${import.meta.env.BASE_URL}images/hero.png`;
};

export default function ProductsSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, formatPrice } = useSettings();
  const searchParams = new URLSearchParams(location.search);
  const initialSearch = searchParams.get("q") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState("All");
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vendorhub_wishlist')) || []; }
    catch { return []; }
  });

  const { addToCart } = useCart();
  const { toasts, addToast } = useToast();

  useEffect(() => {
    setLoading(true);

    if (!API_URL) {
      setProducts(mockProducts);
      setCategories(["All", ...new Set(mockProducts.map(getCategoryName))]);
      setLoading(false);
      return;
    }

    fetch(`${API_URL}/products`)
      .then(res => res.json())
      .then(data => {
        const rawItems = Array.isArray(data) ? data : data.data || [];
        const displayItems = rawItems.length ? rawItems : mockProducts;
        setProducts(displayItems);
        const derivedCategories = ["All", ...new Set(displayItems.map(getCategoryName))];
        setCategories(derivedCategories);
      })
      .catch(err => {
        console.error(err);
        setProducts(mockProducts);
        setCategories(["All", ...new Set(mockProducts.map(getCategoryName))]);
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

  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    const productId = getProductId(product);
    addToCart({
      id: productId,
      name: product.name,
      price: product.price,
      image: getProductImage(product),
      vendor: product.vendor
    });
    addToast(`"${product.name}" ${t("added_to_cart") || "added to cart!"}`);
  };

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const catName = getCategoryName(p);
    const matchCategory = activeCategory === "All" || catName === activeCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="page-container">
      {loading && <Spinner text={t("loading") || "Searching..."} />}
      <ToastContainer toasts={toasts} />
      
      <div className="page-header animate-fade-in" style={{ marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">{t("explore_products") || "Explore Products"}</h1>
          <p className="page-subtitle">{t("explore_subtitle") || "Find everything you need right here"}</p>
        </div>
      </div>

      <div className="search-filter-bar animate-fade-in" style={{ animationDelay: ".1s", display: 'flex', gap: '16px', flexDirection: 'column', marginBottom: '32px' }}>
        <input
          type="text"
          placeholder={t("search_products") || "Search products..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: '1rem', outline: 'none' }}
        />
        <div className="category-filters" style={{ padding: 0, border: 'none', background: 'transparent' }}>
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

      {!loading && filtered.length === 0 && (
        <div className="empty-state animate-fade-in">
          <span className="empty-icon">🔍</span>
          <h3>{t("no_products_found") || "No products match your search"}</h3>
          <p>{t("try_different_keyword") || "Please try a different keyword or category."}</p>
        </div>
      )}

      <div className="product-grid">
        {filtered.map((product, i) => (
          <div
            key={getProductId(product)}
            className="product-card animate-fade-in"
            style={{ animationDelay: `${0.05 * i}s` }}
            onClick={() => navigate(`/products/${getProductId(product)}`)}
          >
            <div className="product-image-wrapper">
              <img 
                src={getProductImage(product)}
                alt={product.name} 
                className="product-image"
                loading="lazy"
                decoding="async"
              />
              <button 
                className={`product-heart ${wishlist.includes(getProductId(product)) ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); toggleWishlist(getProductId(product)); }}
                style={{ color: wishlist.includes(getProductId(product)) ? '#EF4444' : 'inherit' }}
              >
                {wishlist.includes(getProductId(product)) ? '♥' : '♡'}
              </button>
            </div>
            <div className="product-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <ShieldCheck size={14} color="var(--teal)" />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--teal)' }}>{t("elite_verified")}</span>
              </div>
              <h3 className="product-name">{product.name}</h3>
              <p className="product-desc">{product.description}</p>
              <div className="product-footer" style={{ marginTop: '12px' }}>
                <span className="product-price">{formatPrice(product.price)}</span>
                <button
                  className="btn btn-sm btn-teal"
                  onClick={(e) => handleAddToCart(product, e)}
                  disabled={product.stock === 0}
                >
                  <ShoppingCart size={16} />
                </button>
              </div>
              <div style={{ marginTop: '10px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {t('sold_by')} <span 
                  className="brand-link" 
                  style={{ color: 'var(--teal)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                  onClick={(e) => { e.stopPropagation(); navigate(product.vendor?._id ? `/shops/${product.vendor._id}` : "/products"); }}
                >
                  {getVendorName(product.vendor)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
