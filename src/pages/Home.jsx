import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { useCart } from "../context/CartContext";
import { ShoppingCart, Heart, Globe, ShieldCheck, Flame, Search } from "lucide-react";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { t, formatPrice, language } = useSettings();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/products`);
        const data = await res.json();
        setProducts(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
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
        padding: '0 5%'
      }}>
        <div style={{ color: 'white', maxWidth: '700px' }}>
          <div className="verified-trust-badge" style={{ marginBottom: '20px', background: 'rgba(20, 184, 166, 0.2)', border: '1px solid var(--teal)', color: 'white' }}>
            <Globe size={14} /> Global Trade Network Active
          </div>
          <h1 style={{ fontSize: '4.5rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '20px' }}>
            Elite Fashion.<br/>Global Standards.
          </h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.9, marginBottom: '40px' }}>
            The world's premier fashion marketplace. Secured PromptPay payments, real-time logistics, and verified designers from 7 superpower nations.
          </p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <button onClick={() => document.getElementById('collection').scrollIntoView({behavior: 'smooth'})} className="btn btn-primary" style={{ padding: '15px 40px', fontSize: '1.1rem' }}>
              Shop New Collection
            </button>
            <Link to="/settings" className="btn btn-secondary" style={{ padding: '15px 40px', fontSize: '1.1rem', background: 'white', color: 'black' }}>
              {t('language_settings')}
            </Link>
          </div>
        </div>
      </section>

      {/* Product Discovery Grid */}
      <div id="collection" className="container" style={{ padding: '80px 0' }}>
        <header style={{ marginBottom: '50px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Curated Global Collection</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Handpicked designs from our verified artisan network.</p>
          </div>
          <div className="hero-search" style={{ width: '300px', marginBottom: '10px' }}>
             <Search size={18} style={{ marginLeft: '15px', color: '#94a3b8' }} />
             <input 
               type="text" 
               placeholder="Search designs..." 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               style={{ border: 'none', background: 'transparent', width: '100%', padding: '12px', outline: 'none' }}
             />
          </div>
        </header>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div key={product._id} className="product-card animate-scale-in">
              <div className="product-img-wrapper" onClick={() => navigate(`/products/${product._id}`)}>
                <img 
                  src={product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2670&auto=format&fit=crop'} 
                  alt={product.name} 
                  className="product-img"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2670&auto=format&fit=crop'; }}
                />
                
                {product.stock > 0 && product.stock < 10 && (
                  <div className="elite-badge badge-low-stock" style={{ position: 'absolute', top: '15px', left: '15px' }}>
                    <Flame size={12} /> Only {product.stock} {t('scarcity')}
                  </div>
                )}
                
                <button className="wishlist-btn"><Heart size={18} /></button>
              </div>
              
              <div className="product-info">
                <div className="sold-by-brand">
                  <ShieldCheck size={14} color="#14b8a6" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Elite Verified</span>
                </div>
                <h3 className="product-title" onClick={() => navigate(`/products/${product._id}`)}>{product.name}</h3>
                <div className="product-price-row">
                  <span className="product-price">{formatPrice(product.price)}</span>
                  <div className="verified-trust-badge" style={{ fontSize: '0.6rem' }}>Tax Inc.</div>
                </div>
                
                <div style={{ marginTop: '12px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {t('sold_by')} <Link to={`/shops/${product.vendor?._id}`} className="brand-link">{product.vendor?.username || 'Elite Designer'}</Link>
                </div>
                
                <div style={{ marginTop: '20px' }}>
                  <button onClick={() => addToCart({...product, quantity: 1})} className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', gap: '8px' }}>
                    <ShoppingCart size={16} /> {t('add_to_cart')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
           <div style={{ textAlign: 'center', padding: '100px 0' }}>
             <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>No designs match your verification criteria.</p>
           </div>
        )}
      </div>
    </div>
  );
}
