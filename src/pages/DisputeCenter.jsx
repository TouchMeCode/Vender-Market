import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, AlertTriangle, CheckCircle, ChevronRight, Shield } from 'lucide-react';
import Spinner from '../components/Spinner';

export default function DisputeCenter() {
    const [disputes, setDisputes] = useState([]);
    const [loading, setLoading] = useState(true);
    const { t, formatPrice, language } = useSettings();
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/disputes`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('vendorhub_token')}` }
        })
        .then(res => res.json())
        .then(data => {
            setDisputes(data);
            setLoading(false);
        })
        .catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, []);

    const getStatusStyle = (status) => {
        switch(status) {
            case 'open': return { bg: '#eff6ff', color: '#1e40af', label: t('status_open') };
            case 'negotiating': return { bg: '#fff7ed', color: '#9a3412', label: t('status_negotiating') };
            case 'admin_review': return { bg: '#fef2f2', color: '#991b1b', label: t('status_admin_review') };
            case 'resolved': return { bg: '#f0fdf4', color: '#166534', label: t('status_resolved') };
            default: return { bg: '#f1f5f9', color: '#475569', label: status };
        }
    };

    return (
        <div className="page-container animate-fade-in">
            <header className="page-header">
                <div>
                    <h1 className="page-title">{t('hub_support')}</h1>
                    <p className="page-subtitle">{language === 'th' ? 'ติดตามข้อพิพาท การคืนเงิน และสถานะการตัดสินด้วย Elite Guarantee' : 'Track disputes, refunds, and resolution status with our Elite Guarantee.'}</p>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Shield size={20} color="var(--teal)" />
                    <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--teal)' }}>SECURED</span>
                </div>
            </header>

            {loading ? <Spinner /> : (
                <div className="dispute-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {disputes.length === 0 ? (
                        <div className="empty-state">
                            <CheckCircle size={48} color="#cbd5e1" style={{ marginBottom: '16px' }} />
                            <h3>{language === 'th' ? 'ไม่มีข้อพิพาทที่รอดำเนินการ' : 'No active disputes'}</h3>
                            <p>{language === 'th' ? 'ทุกอย่างดูราบรื่นดี หากคุณมีปัญหากับออร์เดอร์ กรุณาไปที่หน้าคำสั่งซื้อเพื่อเริ่มแจ้งปัญหา' : 'Everything looks smooth. If you have an issue with an order, go to My Orders to start a case.'}</p>
                        </div>
                    ) : (
                        disputes.map(case_ => {
                            const status = getStatusStyle(case_.status);
                            return (
                                <div 
                                    key={case_._id} 
                                    className="card" 
                                    onClick={() => navigate(`/support/dispute/${case_._id}`)}
                                    style={{ cursor: 'pointer', padding: '24px', transition: 'all 0.2s', borderLeft: `4px solid ${status.color}` }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                                <span style={{ background: status.bg, color: status.color, padding: '4px 12px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                                    {status.label}
                                                </span>
                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>ID: #{case_._id.slice(-6).toUpperCase()}</span>
                                            </div>
                                            <h3 style={{ margin: '0 0 8px 0', fontSize: '1.2rem' }}>{case_.reason}</h3>
                                            <div style={{ display: 'flex', gap: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                <span><strong>{t('order_ref')}:</strong> {formatPrice(case_.order?.totalPrice)}</span>
                                                <span><strong>{t('opponent')}:</strong> {user?.role === 'customer' ? case_.vendor?.username : case_.buyer?.username}</span>
                                                <span><strong>{t('last_activity')}:</strong> {new Date(case_.updatedAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <ChevronRight style={{ color: '#cbd5e1' }} />
                                    </div>
                                    <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--teal)', fontSize: '0.9rem', fontWeight: 700 }}>
                                        <MessageSquare size={16} />
                                        {case_.messages.length} {language === 'th' ? 'ข้อความในการสนทนา' : 'messages in conversation'}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}
