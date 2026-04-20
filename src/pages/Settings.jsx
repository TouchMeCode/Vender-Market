import React from 'react';
import { useSettings, LANGUAGES, CURRENCIES } from '../context/SettingsContext';

export default function Settings() {
  const { language, setLanguage, currency, setCurrency, t } = useSettings();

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

        <div style={{ marginTop: '40px' }}>
          <button className="btn btn-primary" style={{ width: 'auto', padding: '12px 32px' }} onClick={handleSave}>
            {t('save_preferences')}
          </button>
        </div>
      </div>
    </div>
  );
}
