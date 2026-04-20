import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import Spinner from "../components/Spinner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { t, language } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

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
      // Enterprise Redirect Logic
      if (userData.role === "vendor") navigate("/vendor");
      else if (userData.role === "admin") navigate("/admin");
      else navigate(from, { replace: true });
    } catch (err) {
      setError("Authentication failed. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {loading && <Spinner text={language === 'th' ? "กำลังยืนยันตัวตน..." : "Authenticating..."} />}
      <div className="login-container animate-fade-in">
        <div className="login-header">
          <h1 style={{ fontWeight: 900, letterSpacing: '-0.05em' }}>FashionHub <span style={{ color: 'var(--teal)' }}>Elite</span></h1>
          <p className="login-subtitle">Global Enterprise Connection</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="form-error" style={{ background: '#fef2f2', color: '#dc2626', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>{error}</div>}

          <div className="form-group">
            <label htmlFor="email" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>{t('email') || 'Email Address'}</label>
            <input
              id="email"
              type="email"
              placeholder="e.g. admin@fashionhub.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              style={{ border: '2px solid #e2e8f0' }}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>{t('password') || 'Security Code'}</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              style={{ border: '2px solid #e2e8f0' }}
            />
          </div>

          <button type="submit" className="btn btn-teal btn-block btn-lg" disabled={loading} style={{ height: '56px', fontSize: '1rem', fontWeight: 800 }}>
            {loading ? "Verifying..." : t('login') || "Sign In to Elite Hub"}
          </button>

          <div style={{ textAlign: "center", marginTop: '24px' }}>
             <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
               {t('no_account') || "New to the marketplace?"}{" "}
             </span>
             <Link to="/register" style={{ color: "var(--teal)", fontWeight: 700, fontSize: "0.85rem" }}>
               {t('sign_up') || 'Create Merchant Account'}
             </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
