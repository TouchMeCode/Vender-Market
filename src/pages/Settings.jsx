import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Package, Ticket, Headset, Globe, Lock, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
  const { t, language } = useSettings();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCardClick = (action) => {
    if (action === 'orders') navigate('/track');
    else if (action === 'kyc') alert("Verification request sent successfully. Elite Team will review it shortly.");
    else if (action === 'support') alert("Phase D: 24/7 Support Desk coming soon!");
    else alert("Feature coming soon: " + action);
  };

  return (
    <div className="page-container">
      <div className="animate-fade-in" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        <header style={{ marginBottom: '40px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.02em', marginBottom: '8px' }}>
            {t('customer_hub') || "Your Account"}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            {t('customer_hub_sub') || "Manage your orders, elite perks, and security preferences."}
          </p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          
          {/* Card 1: Orders */}
          <div className="help-card" onClick={() => handleCardClick('orders')} style={{ cursor: 'pointer', background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div style={{ padding: '12px', background: '#f0fdfa', borderRadius: '12px', color: 'var(--teal)', height: 'fit-content' }}>
              <Package size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text)' }}>{t('hub_orders') || 'Your Orders & Shipping'}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{t('hub_orders_desc') || 'Track packages, handle returns, or buy things again.'}</p>
            </div>
            <ChevronRight style={{ color: '#cbd5e1', alignSelf: 'center' }} />
          </div>

          {/* Card 2: Contact Support */}
          <div className="help-card" onClick={() => handleCardClick('support')} style={{ cursor: 'pointer', background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div style={{ padding: '12px', background: '#eff6ff', borderRadius: '12px', color: '#3b82f6', height: 'fit-content' }}>
              <Headset size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text)' }}>{t('hub_support') || 'Contact Elite Support'}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{t('hub_support_desc') || 'Resolve order disputes or contact platform admins.'}</p>
            </div>
            <ChevronRight style={{ color: '#cbd5e1', alignSelf: 'center' }} />
          </div>

          {/* Card 3: Elite Discounts */}
          <div className="help-card" onClick={() => handleCardClick('discounts')} style={{ cursor: 'pointer', background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div style={{ padding: '12px', background: '#fffbeb', borderRadius: '12px', color: '#f59e0b', height: 'fit-content' }}>
              <Ticket size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text)' }}>{t('hub_discounts') || 'Elite Discounts & Vouchers'}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{t('hub_discounts_desc') || 'Manage promo codes, store credit, and Elite points.'}</p>
            </div>
            <ChevronRight style={{ color: '#cbd5e1', alignSelf: 'center' }} />
          </div>

          {/* Card 4: KYC / Verification */}
          {user && (
            <div className="help-card" onClick={() => handleCardClick('kyc')} style={{ cursor: 'pointer', background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
              <div style={{ padding: '12px', background: user.isVerified ? '#dcfce7' : '#fef2f2', borderRadius: '12px', color: user.isVerified ? '#16a34a' : '#ef4444', height: 'fit-content' }}>
                <ShieldCheck size={28} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text)' }}>{t('hub_kyc') || 'Identity Verification (KYC)'}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {user.isVerified 
                     ? (t('verified') || "You are an Elite Verified Merchant.") 
                     : (t('unverified') || "Unverified. Submit documents for Elite status.")}
                </p>
              </div>
              <ChevronRight style={{ color: '#cbd5e1', alignSelf: 'center' }} />
            </div>
          )}

          {/* Card 5: Language & Region */}
          <div className="help-card" onClick={() => navigate('/settings')} style={{ cursor: 'pointer', background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '12px', color: '#64748b', height: 'fit-content' }}>
              <Globe size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text)' }}>{t('hub_language') || 'Language & Region'}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{t('hub_lang_desc') || `Current: ${language.toUpperCase()}. Click to manage or hover globe above.`}</p>
            </div>
            <ChevronRight style={{ color: '#cbd5e1', alignSelf: 'center' }} />
          </div>

          {/* Card 6: Security */}
          <div className="help-card" onClick={() => handleCardClick('security')} style={{ cursor: 'pointer', background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', transition: 'all 0.2s', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <div style={{ padding: '12px', background: '#f3e8ff', borderRadius: '12px', color: '#a855f7', height: 'fit-content' }}>
              <Lock size={28} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 6px 0', color: 'var(--text)' }}>{t('hub_security') || 'Security & Profile'}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{t('hub_security_desc') || 'Change password, manage addresses and emails.'}</p>
            </div>
            <ChevronRight style={{ color: '#cbd5e1', alignSelf: 'center' }} />
          </div>

        </div>

      </div>
    </div>
  );
}

