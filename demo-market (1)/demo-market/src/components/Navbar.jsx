import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

// Navbar หลัก — แสดงลิงก์, ปุ่ม Login/Logout, ตะกร้า, และลิงก์ตาม role
export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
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
          <Link to="/" className="nav-link">Home</Link>

          {/* ปุ่มตาม role */}
          {user?.role === "vendor" && (
            <Link to="/vendor" className="nav-link">🏪 Dashboard</Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className="nav-link">⚙️ Admin</Link>
          )}
        </div>

        {/* ฝั่งขวา */}
        <div className="navbar-actions">
          {/* ปุ่มตะกร้า */}
          <button className="nav-cart-btn" onClick={() => navigate("/checkout")}>
            🛒
            {count > 0 && <span className="cart-badge">{count}</span>}
          </button>

          {/* Login / User info */}
          {user ? (
            <div className="nav-user">
              <span className="nav-username">👤 {user.name}</span>
              <span className="nav-role-badge">{user.role}</span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-auth-btns">
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-teal btn-sm">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
