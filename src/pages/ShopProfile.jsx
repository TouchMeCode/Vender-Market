import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function ShopProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [shopProducts, setShopProducts] = useState([]);
  const [vendorName, setVendorName] = useState("Loading...");
  const [loading, setLoading] = useState(true);
  
  const { addToCart } = useCart();
  const { toasts, addToast } = useToast();

  useEffect(() => {
    setLoading(true);
    // Since /api/shops/ is not yet implemented in backend, 
    // we fetch products and filter by vendor._id
    fetch(`${import.meta.env.VITE_API_URL}/products`)
      .then(res => res.json())
      .then(data => {
        const vendorProducts = data.filter(p => p.vendor?._id === id);
        setShopProducts(vendorProducts);
        if (vendorProducts.length > 0) {
          setVendorName(vendorProducts[0].vendor?.username || "Unknown Vendor");
        } else {
          setVendorName("Shop Not Found or No Products");
        }
      })
      .catch(err => {
        console.error(err);
        addToast("Error fetching shop data");
        setVendorName("Error loading shop");
      })
      .finally(() => setLoading(false));
  }, [id]);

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

  return (
    <div className="page-container">
      {loading && <Spinner text="Loading shop profile..." />}
      <ToastContainer toasts={toasts} />
      
      <div className="hero-section animate-fade-in" style={{ height: '240px', marginBottom: '32px' }}>
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
          alt="Shop Cover"
          className="hero-image"
          style={{ opacity: 0.8 }}
        />
        <div className="hero-overlay" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <h1 className="hero-title" style={{ margin: 0, fontSize: '3rem' }}>{vendorName}</h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '8px' }}>Explore all products from this vendor</p>
        </div>
      </div>

      <div className="section-header animate-fade-in" style={{ animationDelay: ".1s" }}>
        <h2 className="section-title">Products ({shopProducts.length})</h2>
      </div>

      {!loading && shopProducts.length === 0 && (
        <div className="empty-state animate-fade-in">
          <span className="empty-icon">🏪</span>
          <h3>No products available</h3>
          <p>This shop hasn't listed any products yet.</p>
          <button className="btn btn-teal" onClick={() => navigate('/')}>Back to Home</button>
        </div>
      )}

      <div className="product-grid">
        {shopProducts.map((product, i) => (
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
            </div>
            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-desc">{product.description}</p>
              <div className="product-footer">
                <span className="product-price">฿{product.price.toLocaleString()}</span>
                <button
                  className="btn-add-cart"
                  onClick={(e) => handleAddToCart(product, e)}
                  disabled={product.stock === 0}
                  style={{ opacity: product.stock === 0 ? 0.5 : 1 }}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
