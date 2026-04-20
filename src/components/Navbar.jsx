import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useSettings, CURRENCIES, LANGUAGES } from "../context/SettingsContext";
import { Search, ShoppingCart, User, Globe, LogOut, Settings as SettingsIcon } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { t, currency, language, setLanguage, setCurrency } = useSettings();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const currentCurrency = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];

  return (
    <nav className="navbar" style={{ position: 'sticky', top: 0, zIndex: 1000, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #e2e8f0' }}>
      <div className="navbar-inner" style={{ height: '70px' }}>
        
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand" style={{ fontSize: '1.4rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'var(--teal)' }}>Vender</span>
          <span style={{ fontWeight: 400, opacity: 0.8 }}>Market</span>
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
            <Link to="/my-orders" className="nav-link" style={{ fontWeight: 600 }}>📦 {t('hub_orders').split(' ')[1] || 'Orders'}</Link>
          )}
        </div>

        {/* Global Action Hub */}
        <div className="navbar-actions" style={{ gap: '20px' }}>
          
          {/* Currency/Lang Quick Peek (Hover Flyout) */}
          <div className="nav-action-icon hover-menu-container" style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
            <Globe size={18} />
            <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>{language} | {currentCurrency.symbol}</span>
            
            <div className="hover-flyout" style={{
              position: 'absolute', top: '100%', right: '0', 
              background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '20px', width: '260px',
              zIndex: 100, textAlign: 'left'
            }}>
               {/* Language Section */}
               <h4 style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: '#64748b' }}>{t('language_region')}</h4>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '20px' }}>
                 {LANGUAGES.slice(0, 6).map((lang) => (
                    <label key={lang.code} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0', cursor: 'pointer' }}>
                      <input 
                        type="radio" 
                        name="global_lang_nav" 
                        checked={language === lang.code}
                        onChange={() => setLanguage(lang.code)}
                        style={{ cursor: 'pointer', accentColor: 'var(--teal)' }}
                      />
                      <span style={{ fontSize: '0.8rem', fontWeight: language === lang.code ? 700 : 400 }}>{lang.native}</span>
                    </label>
                 ))}
               </div>

               {/* Currency Section */}
               <h4 style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: '#64748b' }}>{t('currency_settings')}</h4>
               <select 
                 value={currency} 
                 onChange={(e) => setCurrency(e.target.value)}
                 style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', outline: 'none', marginBottom: '15px' }}
               >
                 {CURRENCIES.map(curr => (
                    <option key={curr.code} value={curr.code}>{curr.code} - {curr.symbol}</option>
                 ))}
               </select>

               <hr style={{ margin: '15px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
               <Link to="/settings" style={{ display: 'block', textAlign: 'center', fontSize: '0.8rem', color: 'var(--teal)', textDecoration: 'none', fontWeight: 800 }}>
                 {t('manage_preferences')}
               </Link>
            </div>
          </div>

          {/* Search Placeholder */}
          <button className="nav-action-icon" style={{ border: 'none', background: 'none' }} onClick={() => navigate('/products')}>
            <Search size={20} />
          </button>

          {/* Cart Hub */}
          <button className="nav-cart-btn" onClick={() => navigate("/cart")} style={{ position: 'relative' }}>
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
              <button 
                onClick={handleLogout} 
                style={{ border: 'none', background: 'none', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                title={t('logout')}
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => navigate("/login")} style={{ padding: '8px 20px' }}>
              {t('login') || 'Login'}
            </button>
          )}
          
        </div>
      </div>
    </nav>
  );
}
