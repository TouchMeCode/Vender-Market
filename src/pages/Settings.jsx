import { useSettings, LANGUAGES, CURRENCIES } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

export default function Settings() {
  const { language, setLanguage, currency, setCurrency, t } = useSettings();
  const { user } = useAuth();

  const handleSave = () => {
    alert(t('save_preferences') + ' ' + t('success'));
    window.location.href = '/';
  };

  return (
    <div className="settings-container">
      <div className="settings-wrapper animate-fade-in">
        <h1 className="settings-title">{t('language_settings')}</h1>
        <p className="settings-subtitle">Select the language you prefer for browsing, shopping, and communications.</p>
        
        <div className="settings-grid">
          {LANGUAGES.map((lang) => (
            <label key={lang.code} className={`settings-option ${language === lang.code ? 'active' : ''}`}>
              <div className="radio-circle">
                <input 
                  type="radio" 
                  name="language" 
                  value={lang.code} 
                  checked={language === lang.code}
                  onChange={() => setLanguage(lang.code)}
                />
                <span className="dot"></span>
              </div>
              <div className="option-text">
                <span className="lang-name">{lang.name}</span>
                <span className="lang-native">{lang.native}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="divider"></div>

        <h1 className="settings-title">{t('currency_settings')}</h1>
        <p className="settings-subtitle">Select the currency you want to shop with.</p>
        
        <div className="currency-selector-box">
          <select 
            className="elite-select" 
            value={currency} 
            onChange={(e) => setCurrency(e.target.value)}
          >
            {CURRENCIES.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.code} - {curr.name} ({curr.symbol})
              </option>
            ))}
          </select>
        </div>

        {user && (
          <div style={{ marginTop: '40px' }}>
            <div className="divider"></div>
            <h1 className="settings-title">{t('verification_settings') || "Identity Verification"}</h1>
            <p className="settings-subtitle">{t('verification_desc') || "Secure your account and gain the Elite badge."}</p>
            
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>{t('status') || "Status"}</p>
                {user.isVerified ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--teal)', marginTop: '4px' }}>
                    <ShieldCheck size={18} />
                    <span style={{ fontWeight: 800 }}>{t('verified') || "Verified"}</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f59e0b', marginTop: '4px' }}>
                    <ShieldAlert size={18} />
                    <span style={{ fontWeight: 800 }}>{t('unverified') || "Unverified"}</span>
                  </div>
                )}
              </div>
              
              {!user.isVerified && (
                <button 
                  className="btn btn-outline" 
                  style={{ borderColor: 'var(--teal)', color: 'var(--teal)' }}
                  onClick={() => alert("Verification request sent successfully. Elite Team will review it shortly.")}
                >
                  {t('verify_now') || "Verify Now"}
                </button>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: '40px' }}>
          <button className="btn btn-primary" style={{ width: 'auto', padding: '12px 32px' }} onClick={handleSave}>
            {t('save_preferences')}
          </button>
        </div>
      </div>
    </div>
  );
}
