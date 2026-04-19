import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import Spinner from "../components/Spinner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const userData = await login(email, password);
      if (userData.role === "vendor") navigate("/vendor");
      else if (userData.role === "admin") navigate("/admin");
      else navigate("/");
    } catch (err) {
      setError("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {loading && <Spinner text={language === 'th' ? "กำลังยืนยันตัวตน..." : "Authenticating..."} />}
      <div className="login-container animate-fade-in">
        <div className="login-header">
          <h1>VendorHub</h1>
          <p className="login-subtitle">{language === 'th' ? 'แพลตฟอร์มจัดการตลาดออนไลน์' : 'Marketplace Management Platform'}</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">{language === 'th' ? 'อีเมล' : 'Email'}</label>
            <input
              id="email"
              type="email"
              placeholder={language === 'th' ? 'เช่น customer@test.com' : 'e.g. customer@test.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">{language === 'th' ? 'รหัสผ่าน' : 'Password'}</label>
            <input
              id="password"
              type="password"
              placeholder={language === 'th' ? 'กรอกรหัสผ่านของคุณ' : 'Enter any password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
            />
          </div>

          <button type="submit" className="btn btn-teal btn-block btn-lg" disabled={loading}>
            {loading ? (language === 'th' ? "กำลังเข้าสู่ระบบ..." : "Signing in...") : (language === 'th' ? "เข้าสู่ระบบ" : "Sign In")}
          </button>

          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button type="button" className="btn btn-secondary" style={{ fontSize: "0.82rem" }}
              onClick={() => { /* noop for demo */ }}>
              Sign up
            </button>
            <button type="button" className="btn btn-secondary" style={{ fontSize: "0.82rem" }}
              onClick={() => { /* noop for demo */ }}>
              Log in
            </button>
          </div>

          <div className="login-hints">
            <p className="hint-title">🔑 {language === 'th' ? 'บัญชีทดลองใช้งาน:' : 'Demo Accounts:'}</p>
            <div className="hint-item" onClick={() => { setEmail("customer@test.com"); setPassword("demo"); }}>
              <span className="hint-badge customer">Customer</span>
              <code>customer@test.com</code>
            </div>
            <div className="hint-item" onClick={() => { setEmail("vendor@test.com"); setPassword("demo"); }}>
              <span className="hint-badge vendor">Vendor</span>
              <code>vendor@test.com</code>
            </div>
            <div className="hint-item" onClick={() => { setEmail("admin@test.com"); setPassword("demo"); }}>
              <span className="hint-badge admin">Admin</span>
              <code>admin@test.com</code>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
