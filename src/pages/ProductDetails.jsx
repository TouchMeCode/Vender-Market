import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ToastContainer, { useToast } from "../components/Toast";
import Spinner from "../components/Spinner";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { toasts, addToast } = useToast();

  useEffect(() => {
    setLoading(true);
    // Since backend might not have GET /:id yet, we fetch all and find the product
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => {
        const found = data.find(p => p._id === id);
        if (found) {
          setProduct(found);
        } else {
          addToast("Product not found");
        }
      })
      .catch(err => {
        console.error(err);
        addToast("Error fetching product");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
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
      {loading && <Spinner text="Loading detail..." />}
      <ToastContainer toasts={toasts} />
      
      {!loading && !product && (
        <div className="empty-state animate-fade-in">
          <span className="empty-icon">😢</span>
          <h3>Product Not Found</h3>
          <p>The product you are looking for does not exist or has been removed.</p>
          <button className="btn btn-teal" onClick={() => navigate('/')}>Return to Shop</button>
        </div>
      )}

      {product && (
        <div className="card animate-fade-in" style={{ padding: '32px', display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 400px' }}>
            <img 
              src={product.images?.[0] || 'https://via.placeholder.com/300'} 
              alt={product.name} 
              style={{ width: '100%', borderRadius: 'var(--radius-lg)', objectFit: 'cover', height: '400px' }} 
              onError={(e) => { e.target.src = 'https://via.placeholder.com/400' }}
            />
          </div>
          <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
              <span className="hero-tag" style={{ background: 'var(--teal)', color: 'white', border: 'none', padding: '4px 12px', fontSize: '0.8rem' }}>
                {product.category?.name || 'Category'}
              </span>
            </div>
            <h1 style={{ fontSize: '2.4rem', fontWeight: '800', marginBottom: '8px', letterSpacing: '-0.02em' }}>{product.name}</h1>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text)', marginBottom: '24px' }}>
              ฿{product.price.toLocaleString()}
            </div>
            
            <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '32px' }}>
              {product.description}
            </p>
            
            <div style={{ background: 'var(--bg-hero)', padding: '16px', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
              <p style={{ margin: 0, fontWeight: '600' }}>Vendor Information</p>
              <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {product.vendor?.username || 'Unknown Vendor'}
              </p>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
              <p style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--danger)', marginBottom: '16px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: product.stock > 0 ? 'var(--success)' : 'var(--danger)', display: 'inline-block' }}></span>
                {product.stock > 0 ? `${product.stock} units available` : 'Out of stock'}
              </p>
              
              <div style={{ display: 'flex', gap: '16px' }}>
                <button 
                  className="btn btn-teal btn-lg" 
                  onClick={handleAddToCart} 
                  disabled={product.stock === 0}
                  style={{ flex: 1 }}
                >
                  {product.stock > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
                </button>
                <button className="btn btn-secondary btn-lg" onClick={() => navigate(-1)}>
                  Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
