import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { ShoppingCart, ShieldCheck } from 'lucide-react';
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function ShopProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, formatPrice, language } = useSettings();
  const [shopProducts, setShopProducts] = useState([]);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const { addToCart } = useCart();
  const { toasts, addToast } = useToast();

  useEffect(() => {
    setLoading(true);
    fetch(`${import.meta.env.VITE_API_URL}/shops/${id}`)
      .then(res => {
          if (!res.ok) throw new Error("Shop not found");
          return res.json();
      })
      .then(data => {
        setShopProducts(data.products || []);
        setShop(data.shop);
      })
      .catch(err => {
        console.error(err);
        addToast(language === 'th' ? "ไม่พบข้อมูลร้านค้า" : "Error fetching shop data");
      })
      .finally(() => setLoading(false));
  }, [id, language, addToast]);

  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    addToCart({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || 'https://via.placeholder.com/300'
    });
    addToast(`"${product.name}" added to cart!`);
  };

  if (!loading && !shop) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
         <h1 style={{ fontSize: '4rem' }}>🛰️</h1>
         <h2>Shop Not Found</h2>
         <p>The vendor profile you are looking for does not exist or has been suspended.</p>
         <button className="btn btn-teal" onClick={() => navigate('/')}>Back to Marketplace</button>
      </div>
    );
  }

  const shopName = shop?.shopName || shop?.username || "Elite Vendor";
  const bannerUrl = shop?.shopBanner 
    ? (shop.shopBanner.startsWith('http') ? shop.shopBanner : `${import.meta.env.VITE_API_URL.replace('/api', '')}${shop.shopBanner}`)
    : "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200";

  return (
    <div className="page-container">
      {loading && <Spinner text={t("loading") || "Loading shop profile..."} />}
      <ToastContainer toasts={toasts} />
      
      <div className="hero-section animate-fade-in" style={{ height: '350px', marginBottom: '0', position: 'relative' }}>
        <img
          src={bannerUrl}
          alt="Shop Cover"
          className="hero-image"
          style={{ opacity: 0.9, objectFit: 'cover' }}
        />
        <div className="hero-overlay" style={{ background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.8))', alignItems: 'flex-end', padding: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
             <div style={{ 
               width: '120px', height: '120px', borderRadius: '50%', border: '4px solid white', 
               background: 'white', overflow: 'hidden', flexShrink: 0, boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
             }}>
                {shop?.shopLogo ? (
                   <img src={shop.shopLogo.startsWith('http') ? shop.shopLogo : `${import.meta.env.VITE_API_URL.replace('/api', '')}${shop.shopLogo}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Logo" />
                ) : (
                   <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--teal)', color: 'white', fontSize: '2.5rem', fontWeight: 900 }}>
                      {shopName.charAt(0).toUpperCase()}
                   </div>
                )}
             </div>
             <div>
                <h1 className="hero-title" style={{ margin: 0, fontSize: '3.5rem', display: 'flex', alignItems: 'center', gap: '15px' }}>
                  {shopName}
                  {shop?.isVerified && <ShieldCheck color="#38bdf8" size={32} />}
                </h1>
                <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem', maxWidth: '700px', marginTop: '10px' }}>
                  {shop?.shopDescription || t("explore_shop_products")}
                </p>
             </div>
          </div>
        </div>
      </div>

      <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', marginBottom: '40px' }}>
         <div className="page-inner" style={{ padding: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '30px', color: 'var(--text-secondary)', fontWeight: 600 }}>
               <span>📦 {shopProducts.length} Products</span>
               <span>✨ {shop?.elitePoints || 0} Elite Points</span>
               <span>🌍 Global Shipment Available</span>
            </div>
            {shop?.socialLinks && (
              <div style={{ display: 'flex', gap: '15px' }}>
                 {shop.socialLinks.facebook && <a href={`https://facebook.com/${shop.socialLinks.facebook}`} target="_blank" rel="noreferrer" style={{ background: '#f1f5f9', padding: '10px', borderRadius: '50%', color: '#1877F2' }}>FB</a>}
                 {shop.socialLinks.instagram && <a href={`https://instagram.com/${shop.socialLinks.instagram}`} target="_blank" rel="noreferrer" style={{ background: '#f1f5f9', padding: '10px', borderRadius: '50%', color: '#E1306C' }}>IG</a>}
                 {shop.socialLinks.line && <span style={{ background: '#f1f5f9', padding: '8px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 800, color: '#06C755' }}>LINE: {shop.socialLinks.line}</span>}
              </div>
            )}
         </div>
      </div>

      <div className="section-header animate-fade-in" style={{ animationDelay: ".1s", marginBottom: '32px' }}>
        <h2 className="section-title">Designer Collection</h2>
      </div>

      {!loading && shopProducts.length === 0 && (
        <div className="empty-state animate-fade-in">
          <span className="empty-icon">🏪</span>
          <h3>{t("no_products_available") || "No products available"}</h3>
          <p>{t("shop_empty") || "This shop hasn't listed any products yet."}</p>
          <button className="btn btn-teal" onClick={() => navigate('/')}>{t("back_to_home") || "Back to Home"}</button>
        </div>
      )}

      <div className="product-grid" style={{ marginBottom: '80px' }}>
        {shopProducts.map((product, i) => (
          <div
            key={product._id}
            className="product-card animate-fade-in"
            style={{ animationDelay: `${0.05 * i}s` }}
            onClick={() => navigate(`/products/${product._id}`)}
          >
            <div className="product-image-wrapper">
              <img 
                src={product.images?.[0]?.startsWith('http') 
                    ? product.images[0] 
                    : `${import.meta.env.VITE_API_URL.replace('/api', '')}${product.images?.[0] || '/uploads/placeholder.png'}`} 
                alt={product.name} 
                className="product-image" 
              />
              <button className="product-heart" onClick={(e) => e.stopPropagation()}>🤍</button>
            </div>
            <div className="product-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <ShieldCheck size={14} color="var(--teal)" />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--teal)' }}>{t("elite_verified") || "Elite Verified"}</span>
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
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
