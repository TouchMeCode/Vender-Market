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
        padding: '0'
      }}>
        <div className="container" style={{ color: 'white', maxWidth: '700px' }}>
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
        <header style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Curated Global Collection</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Handpicked designs from our verified artisan network.</p>
          
          <div className="hero-search" style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', alignItems: 'center', background: 'white', borderRadius: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
             <Search size={20} style={{ margin: '0 16px', color: '#94a3b8' }} />
             <input 
               type="text" 
               placeholder="Search designs..." 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               style={{ border: 'none', background: 'transparent', width: '100%', padding: '16px 16px 16px 0', outline: 'none', fontSize: '1rem' }}
             />
          </div>
        </header>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div key={product._id} className="product-card animate-scale-in">
              <div className="product-image-wrapper" onClick={() => navigate(`/products/${product._id}`)}>
                <img 
                  src={product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2670&auto=format&fit=crop'} 
                  alt={product.name} 
                  className="product-image"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?q=80&w=2670&auto=format&fit=crop'; }}
                />
                <button className="product-heart"><Heart size={18} /></button>
              </div>
              
              <div className="product-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <ShieldCheck size={14} color="var(--teal)" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--teal)' }}>Elite Verified</span>
                </div>
                <h3 className="product-name" onClick={() => navigate(`/products/${product._id}`)}>{product.name}</h3>
                <p className="product-desc">{product.description}</p>
                
                <div className="product-footer">
                  <span className="product-price">{formatPrice(product.price)}</span>
                  <button onClick={() => addToCart({...product, quantity: 1})} className="btn btn-sm btn-teal">
                    <ShoppingCart size={16} />
                  </button>
                </div>

                <div style={{ marginTop: '12px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {t('sold_by')} <Link to={`/shops/${product.vendor?._id}`} className="brand-link" style={{ color: 'var(--teal)', fontWeight: 600 }}>{product.vendor?.username || 'Elite Designer'}</Link>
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
