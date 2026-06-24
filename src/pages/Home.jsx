import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { useCart } from "../context/CartContext";
import { ShoppingCart, Heart, Globe, ShieldCheck, Flame, Search } from "lucide-react";
import { mockProducts } from "../data/mockData";

const API_URL = import.meta.env.VITE_API_URL;

const getProductId = (product) => product._id || product.id;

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

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { t, formatPrice, language } = useSettings();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      if (!API_URL) {
        setProducts(mockProducts);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/products`);
        const data = await res.json();
        // Handle both raw array (old) and { data: [...] } (Elite 2.0)
        const rawProducts = Array.isArray(data) ? data : data.data || [];
        setProducts(rawProducts.length ? rawProducts : mockProducts);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setProducts(mockProducts);
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading-spinner"></div>;

  return (
    <div className="home-page">
      {/* Elite 2.8 Hero Section */}
      <section className="hero-section animate-fade-in" style={{ 
        height: '600px', 
        background: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.4)), url("https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2670&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        padding: '0'
      }}>
        <div className="container" style={{ color: 'white', maxWidth: '700px' }}>
          <div className="verified-trust-badge" style={{ marginBottom: '20px', background: 'rgba(20, 184, 166, 0.2)', border: '1px solid var(--teal)', color: 'white' }}>
            <Globe size={14} /> {t('live_hub')}
          </div>
          <h1 style={{ fontSize: '4.5rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '20px' }}>
            {t('hero_title')}
          </h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '40px' }}>
            {t('hero_subtitle')}
          </p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <button onClick={() => document.getElementById('collection').scrollIntoView({behavior: 'smooth'})} className="btn btn-primary" style={{ padding: '15px 40px', fontSize: '1.1rem' }}>
              {t('shop_collection')}
            </button>
            <Link to="/settings" className="btn btn-secondary" style={{ padding: '15px 40px', fontSize: '1.1rem', background: 'white', color: 'black' }}>
              {t('language_settings')}
            </Link>
          </div>
        </div>
      </section>

      {/* Product Discovery Grid */}
      <div id="collection" className="container" style={{ padding: '80px 0' }}>
        <header style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>{t('curated_collection')}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{t('handpicked_designs')}</p>
          
          <div className="hero-search" style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', alignItems: 'center', background: 'white', borderRadius: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
             <Search size={20} style={{ margin: '0 16px', color: '#94a3b8' }} />
             <input 
               type="text" 
               placeholder={t('search_designs')} 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               style={{ border: 'none', background: 'transparent', width: '100%', padding: '16px 16px 16px 0', outline: 'none', fontSize: '1rem' }}
             />
          </div>
        </header>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div key={getProductId(product)} className="product-card animate-scale-in">
              <div className="product-image-wrapper" onClick={() => navigate(`/products/${getProductId(product)}`)}>
                <img 
                  src={getProductImage(product)}
                  alt={product.name} 
                  className="product-image"
                  loading="lazy"
                  decoding="async"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2670&auto=format&fit=crop'; }}
                />
                <button className="product-heart"><Heart size={18} /></button>
              </div>
              
              <div className="product-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <ShieldCheck size={14} color="var(--teal)" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--teal)' }}>{t('elite_verified')}</span>
                </div>
                <h3 className="product-name" onClick={() => navigate(`/products/${getProductId(product)}`)}>{product.name}</h3>
                <p className="product-desc">{product.description}</p>
                
                <div className="product-footer">
                  <span className="product-price">{formatPrice(product.price)}</span>
                  <button onClick={() => addToCart({...product, quantity: 1})} className="btn btn-sm btn-teal">
                    <ShoppingCart size={16} />
                  </button>
                </div>

                <div style={{ marginTop: '12px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {t('sold_by')} <Link to={product.vendor?._id ? `/shops/${product.vendor._id}` : "/products"} className="brand-link" style={{ color: 'var(--teal)', fontWeight: 600 }}>{getVendorName(product.vendor)}</Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
           <div style={{ textAlign: 'center', padding: '100px 0' }}>
             <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>{t('no_designs_match')}</p>
           </div>
        )}
      </div>
    </div>
  );
}
