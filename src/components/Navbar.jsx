import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSettings, CURRENCIES } from "../context/SettingsContext";
import { Search, ShoppingCart, User, Globe, LogOut, Settings as SettingsIcon } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { t, currency, language } = useSettings();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const currentCurrency = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];

  return (
    <nav className="navbar" style={{ position: 'sticky', top: 0, zIndex: 1000, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #e2e8f0' }}>
      <div className="navbar-inner" style={{ padding: '0 5%', height: '70px' }}>
        
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand" style={{ fontSize: '1.4rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'var(--teal)' }}>FashionHub</span>
          <span style={{ fontWeight: 400, opacity: 0.5 }}>Elite</span>
        </Link>

        {/* Dynamic Navigation */}
        <div className="navbar-links" style={{ gap: '30px' }}>
          {user?.role === "vendor" && (
            <Link to="/vendor" className="nav-link" style={{ fontWeight: 600 }}>{t('seller_center')}</Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className="nav-link" style={{ fontWeight: 600 }}>{t('admin_hub')}</Link>
          )}
          {user?.role === "customer" && (
            <Link to="/my-orders" className="nav-link" style={{ fontWeight: 600 }}>📦 {t('my_orders')}</Link>
          )}
        </div>

        {/* Global Action Hub */}
        <div className="navbar-actions" style={{ gap: '20px' }}>
          
          {/* Currency/Lang Quick Peek */}
          <Link to="/settings" className="nav-action-icon" style={{ display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none', color: 'var(--text-secondary)' }}>
            <Globe size={18} />
            <span style={{ fontSize: '0.75rem', fontWeight: 800 }}>{language.toUpperCase()} | {currentCurrency.symbol}</span>
          </Link>

          {/* Search Placeholder */}
          <button className="nav-action-icon" style={{ border: 'none', background: 'none' }}>
            <Search size={20} />
          </button>

          {/* Cart Hub */}
          <button className="nav-cart-btn" onClick={() => navigate("/checkout")} style={{ position: 'relative' }}>
            <ShoppingCart size={22} />
            {count > 0 && (
              <span className="cart-badge" style={{ 
                position: 'absolute', top: '-8px', right: '-8px', 
                background: 'var(--teal)', color: 'white', border: '2px solid white' 
              }}>
                {count}
              </span>
            )}
          </button>

          <div style={{ width: '1px', height: '24px', background: '#e2e8f0' }}></div>

          {/* User Auth Portal */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{user.username}</span>
                <span style={{ fontSize: '0.65rem', color: 'var(--teal)', textTransform: 'uppercase', fontWeight: 800 }}>{user.role}</span>
              </div>
              <button onClick={handleLogout} style={{ border: 'none', background: 'none', color: '#ef4444' }}>
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => navigate("/login")} style={{ padding: '8px 20px' }}>
              {t('checkout')}
            </button>
          )}
          
        </div>
      </div>
    </nav>
  );
}
