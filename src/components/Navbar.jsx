import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";

// Navbar หลัก — แสดงลิงก์, ปุ่ม Login/Logout, ตะกร้า, และลิงก์ตาม role
export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* โลโก้ + ชื่อเว็บ */}
        <Link to="/" className="navbar-brand">
          🛒 <span>VendorHub</span>
        </Link>

        {/* เมนูลิงก์กลาง */}
        <div className="navbar-links">
          <Link to="/" className="nav-link">{language === 'th' ? 'หน้าหลัก' : 'Home'}</Link>

          {/* ปุ่มตาม role */}
          {user?.role === "vendor" && (
            <Link to="/vendor" className="nav-link">🏪 {language === 'th' ? 'จัดการร้าน' : 'Dashboard'}</Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className="nav-link">⚙️ {language === 'th' ? 'ผู้ดูแลระบบ' : 'Admin'}</Link>
          )}
        </div>

        {/* ฝั่งขวา */}
        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* ปุ่มเปลี่ยนภาษา */}
          <button className="btn btn-secondary btn-sm" onClick={toggleLanguage}>
            {language === 'th' ? '🇹🇭 TH' : '🇬🇧 EN'}
          </button>

          {/* ปุ่มตะกร้า */}
          <button className="nav-cart-btn" onClick={() => navigate("/checkout")}>
            🛒
            {count > 0 && <span className="cart-badge">{count}</span>}
          </button>

          {/* Login / User info */}
          {user ? (
            <div className="nav-user" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span className="nav-username">👤 {user.name}</span>
              <span className="nav-role-badge">{user.role}</span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                {language === 'th' ? 'ออกจากระบบ' : 'Logout'}
              </button>
            </div>
          ) : (
            <div className="nav-auth-btns" style={{ display: 'flex', gap: '8px' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">{language === 'th' ? 'เข้าสู่ระบบ' : 'Login'}</Link>
              <Link to="/register" className="btn btn-teal btn-sm">{language === 'th' ? 'สมัครสมาชิก' : 'Sign Up'}</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
