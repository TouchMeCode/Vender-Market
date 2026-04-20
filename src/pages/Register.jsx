import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import Spinner from "../components/Spinner";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { register } = useAuth();
  const { t, language } = useSettings();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setError(t('fill_all_fields'));
      return;
    }
    if (password !== confirmPassword) {
      setError(language === 'th' ? 'รหัสผ่านไม่ตรงกัน' : 'Passwords do not match');
      return;
    }
    setError("");
    setLoading(true);
    try {
      const userData = await register(name, email, password, role);
      if (userData.role === "vendor") navigate("/vendor");
      else if (userData.role === "admin") navigate("/admin");
      else navigate("/");
    } catch (err) {
      setError(t('registration_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {loading && <Spinner text={t('creating_account')} />}
      <div className="login-container animate-fade-in">
        <div className="login-header">
          <h1>{t('join_elite_hub')}</h1>
          <p className="login-subtitle">{t('global_registration')}</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="name" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>{t('full_name')}</label>
            <input id="name" type="text" placeholder="e.g. Elite Member" value={name} onChange={(e) => setName(e.target.value)} className="form-input" style={{ border: '2px solid #e2e8f0' }} />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>{t('email')}</label>
            <input id="reg-email" type="email" placeholder="hello@vendor.com" value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" style={{ border: '2px solid #e2e8f0' }} />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>{t('password')}</label>
            <input id="reg-password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="form-input" style={{ border: '2px solid #e2e8f0' }} />
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>{t('confirm_password')}</label>
            <input id="reg-confirm" type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="form-input" style={{ border: '2px solid #e2e8f0' }} />
          </div>

          <div className="form-group">
            <label htmlFor="reg-role" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b' }}>{t('account_type')}</label>
            <select id="reg-role" value={role} onChange={(e) => setRole(e.target.value)} className="form-input elite-select" style={{ border: '2px solid #e2e8f0' }}>
              <option value="customer">🛒 {t('global_customer')}</option>
              <option value="vendor">🏪 {t('verified_merchant')}</option>
            </select>
          </div>

          <button type="submit" className="btn btn-teal btn-block btn-lg" disabled={loading}>
            {loading ? t('loading') : t('sign_up')}
          </button>

          <div style={{ textAlign: "center", marginTop: "16px" }}>
            <span style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>
              {t('already_registered')}{" "}
            </span>
            <Link to="/login" style={{ color: "var(--teal)", fontWeight: 600, fontSize: "0.88rem", textDecoration: "none" }}>
              {t('login')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
