import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { Search, Package, Truck, CheckCircle, Clock, ChevronRight, MapPin } from 'lucide-react';
import { useParams } from 'react-router-dom';

export default function TrackingPage() {
  const { t } = useSettings();
  const { id } = useParams();
  const [trackId, setTrackId] = useState(id || "");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!trackId) return;
    
    setLoading(true);
    try {
      // Mocking the tracking data for Phase C Visuals
      setTimeout(() => {
        setOrder({
          id: trackId,
          status: t('status_in_transit'),
          carrier: 'Elite Global Express',
          lastLocation: 'Distribution Center (TH-BKK)',
          timeline: [
            { status: t('status_order_placed'), time: 'April 20, 2026 - 10:30 AM', completed: true },
            { status: t('status_processing'), time: 'April 20, 2026 - 02:15 PM', completed: true },
            { status: t('status_in_transit'), time: 'April 21, 2026 - 08:00 AM', completed: true, active: true },
            { status: t('status_delivered'), time: t('pending'), completed: false }
          ]
        });
        setLoading(false);
      }, 800);
    } catch (err) {
      setLoading(false);
      alert(t('invalid_tracking') || "Invalid Tracking Number");
    }
  };

  return (
    <div className="page-container animate-fade-in" style={{ background: 'var(--bg)', minHeight: 'calc(100vh - 70px)' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        {/* Search Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontWeight: 900, fontSize: '2.5rem', marginBottom: '10px' }}>{t('track_order')}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{t('tracking_desc')}</p>
          
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginTop: '30px', background: 'white', padding: '8px', borderRadius: 'var(--radius-full)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', paddingLeft: '20px', color: 'var(--text-muted)' }}>
              <Search size={20} />
            </div>
            <input 
              type="text" 
              placeholder={t('tracking_placeholder')}
              value={trackId}
              onChange={(e) => setTrackId(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none', padding: '12px', fontSize: '1rem', background: 'transparent' }} 
            />
            <button className="btn btn-teal" style={{ borderRadius: 'var(--radius-full)', padding: '12px 30px' }}>
              {t('track')}
            </button>
          </form>
        </div>

        {loading && <div style={{ textAlign: 'center', padding: '50px' }}>{t('verifying_logistics')}</div>}

        {order && (
          <div className="card animate-scale-in" style={{ padding: '0', overflow: 'hidden' }}>
            {/* Order Status Summary */}
            <div style={{ background: 'var(--teal)', color: 'white', padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ margin: 0, opacity: 0.8, fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 800 }}>{t('currently_status')}</p>
                <h2 style={{ color: 'white', margin: 0, fontSize: '1.8rem', fontWeight: 900 }}>{order.status}</h2>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0, opacity: 0.8, fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 800 }}>{t('carrier')}</p>
                <p style={{ margin: 0, fontWeight: 700 }}>{order.carrier}</p>
              </div>
            </div>

            {/* Visual Timeline */}
            <div style={{ padding: '40px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {order.timeline.map((item, index) => (
                  <div key={index} style={{ display: 'flex', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ 
                        width: '32px', height: '32px', borderRadius: '50%', 
                        background: item.completed ? 'var(--teal)' : '#f1f5f9',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: item.completed ? 'white' : '#cbd5e1',
                        border: item.active ? '4px solid #ccfbf1' : 'none',
                        zIndex: 2
                      }}>
                        {item.completed ? <CheckCircle size={18} /> : <div style={{width:8, height:8, borderRadius:'50%', background:'#cbd5e1'}}></div>}
                      </div>
                      {index !== order.timeline.length - 1 && (
                        <div style={{ width: '2px', flex: 1, background: item.completed ? 'var(--teal)' : '#f1f5f9', margin: '-2px 0' }}></div>
                      )}
                    </div>
                    <div style={{ paddingBottom: '30px' }}>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: 800, color: item.completed ? 'var(--text)' : 'var(--text-muted)' }}>{item.status}</h4>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.time}</p>
                      {item.active && (
                        <div style={{ marginTop: '12px', padding: '12px 16px', background: 'var(--teal-light)', borderRadius: '12px', border: '1px solid #ccfbf1', display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <MapPin size={16} color="var(--teal)" />
                          <span style={{ fontSize: '0.85rem', color: 'var(--teal-dark)', fontWeight: 700 }}>{order.lastLocation}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assistance Footer */}
            <div style={{ padding: '20px 40px', background: '#f8fafc', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t('need_help_shipment')}</p>
              <button className="btn btn-sm btn-outline" onClick={() => (window.location.href='/support')} style={{ border: 'none', color: 'var(--teal)', fontWeight: 800 }}>{t('contact_hub_admin')} <ChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
