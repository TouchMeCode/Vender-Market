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
    // เรียก API โดยตรงด้วย ID (แก้ไขจากเดิมที่ดึงทั้งหมดมาหา)
    fetch(`${import.meta.env.VITE_API_URL}/products/${id}`)
      .then(res => {
        if (!res.ok) throw new Error("ไม่พบสินค้า");
        return res.json();
      })
      .then(data => {
        setProduct(data);
      })
      .catch(err => {
        console.error(err);
        addToast("Error fetching product details");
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
        <>
          <div className="card animate-fade-in" style={{ padding: '32px', display: 'flex', gap: '40px', flexWrap: 'wrap', marginBottom: '32px' }}>
            <div style={{ flex: '1 1 400px' }}>
              <img 
                src={product.images?.[0] || 'https://via.placeholder.com/300'} 
                alt={product.name} 
                style={{ width: '100%', borderRadius: 'var(--radius-lg)', objectFit: 'cover', height: '400px' }} 
                onError={(e) => { e.target.src = 'https://via.placeholder.com/400' }}
              />
            </div>
            <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="hero-tag" style={{ background: 'var(--teal)', color: 'white', border: 'none', padding: '4px 12px', fontSize: '0.8rem' }}>
                  {product.category?.name || 'Category'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ color: '#fbbf24', fontSize: '1.2rem' }}>★</span>
                    <span style={{ fontWeight: 600 }}>{product.avgRating?.toFixed(1) || "0.0"}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({product.numReviews || 0} reviews)</span>
                </div>
              </div>
              <h1 style={{ fontSize: '2.4rem', fontWeight: '800', marginBottom: '8px', letterSpacing: '-0.02em' }}>{product.name}</h1>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text)', marginBottom: '24px' }}>
                ฿{product.price.toLocaleString()}
              </div>
              
              <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '32px' }}>
                {product.description}
              </p>
              
              <div style={{ background: 'var(--bg-hero)', padding: '16px', borderRadius: 'var(--radius-sm)', marginBottom: '24px', border: '1px solid var(--border-light)' }}>
                <p style={{ margin: 0, fontWeight: '700', fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Seller Information</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--teal)', color: 'white', display: 'flex', alignItems: 'center', justifyItems: 'center', fontWeight: 800, fontSize: '0.8rem', paddingLeft: '8px' }}>
                    {product.vendor?.username ? product.vendor.username.charAt(0).toUpperCase() : 'V'}
                  </div>
                  <div className="sold-by-brand">
                    <span>Sold by</span>
                    <span className="brand-link" style={{ fontSize: '1rem' }}>{product.vendor?.username || 'FashionHub Elite'}</span>
                    <span style={{ color: 'var(--success)', fontSize: '0.9rem' }}>✔</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                <p style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--danger)', marginBottom: '16px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: product.stock > 0 ? 'var(--success)' : 'var(--danger)', display: 'inline-block' }}></span>
                  {product.stock > 0 ? `${product.stock} units in global inventory` : 'Out of stock'}
                  {product.stock < 10 && product.stock > 0 && (
                    <span className="elite-badge badge-low-stock">Limited Scarcity</span>
                  )}
                </p>

                {/* Amazon-style Logistics Estimator */}
                <div style={{ marginBottom: '24px', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                  <div style={{ background: '#f8fafc', padding: '10px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Global Logistics Estimator</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--teal)', fontWeight: 700 }}>VERIFIED</span>
                  </div>
                  <div style={{ padding: '16px', fontSize: '0.9rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Shipping to: Thailand</span>
                      <span style={{ fontWeight: 600 }}>฿199</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Estimated Tax (7%):</span>
                      <span style={{ fontWeight: 600 }}>฿{(product.price * 0.07).toLocaleString()}</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '12px', borderTop: '1px dashed var(--border)', paddingTop: '8px' }}>
                      * Final shipping & taxes calculated at checkout based on destination.
                    </p>
                  </div>
                </div>
                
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

          {/* Reviews Section */}
          <div className="card animate-fade-in" style={{ padding: '32px' }}>
            <h2 style={{ marginBottom: '24px' }}>Customer Reviews</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
              {/* Submit Review */}
              <div className="review-form">
                <h4 style={{ marginBottom: '16px' }}>Write a Review</h4>
                <ReviewForm productId={id} onReviewAdded={() => window.location.reload()} />
              </div>

              {/* Reviews List */}
              <div className="reviews-list">
                <h4 style={{ marginBottom: '16px' }}>What others say</h4>
                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map((review, idx) => (
                    <div key={idx} style={{ paddingBottom: '16px', marginBottom: '16px', borderBottom: '1px solid var(--border-light)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 600 }}>{review.username}</span>
                        <div style={{ color: '#fbbf24' }}>
                          {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                        </div>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>{review.comment}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first to share your experience!</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ReviewForm({ productId, onReviewAdded }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!localStorage.getItem("vendorhub_token")) {
      addToast("Please login to leave a review");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem("vendorhub_token")}`
        },
        body: JSON.stringify({ rating, comment })
      });
      if (res.ok) {
        addToast("Review submitted! ✨");
        onReviewAdded();
      } else {
        const error = await res.json();
        addToast(error.message || "Failed to submit review");
      }
    } catch (err) {
      addToast("System error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Rating</label>
        <div style={{ display: 'flex', gap: '8px', fontSize: '1.5rem', cursor: 'pointer' }}>
          {[1, 2, 3, 4, 5].map(star => (
            <span key={star} onClick={() => setRating(star)} style={{ color: star <= rating ? '#fbbf24' : '#e2e8f0' }}>
              ★
            </span>
          ))}
        </div>
      </div>
      <div className="form-group">
        <label>Your Comment</label>
        <textarea 
          className="form-input form-textarea" 
          placeholder="Share your thoughts on this fashion item..." 
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />
      </div>
      <button type="submit" className="btn btn-teal btn-block" disabled={submitting}>
        {submitting ? "Submitting..." : "Post Review"}
      </button>
    </form>
  );
}
