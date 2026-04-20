import React, { useState, useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { Wallet, CreditCard, ArrowUpRight, ArrowDownLeft, Plus, Zap, Award } from 'lucide-react';
import Spinner from '../components/Spinner';

export default function EliteWallet() {
    const { t, formatPrice, currency } = useSettings();
    const { user } = useAuth();
    const [stats, setStats] = useState({ balance: 0, points: 0 });
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isToppingUp, setIsToppingUp] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [balRes, txRes] = await Promise.all([
                fetch(`${import.meta.env.VITE_API_URL}/transactions/balance`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('vendorhub_token')}` }
                }),
                fetch(`${import.meta.env.VITE_API_URL}/transactions/my`, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('vendorhub_token')}` }
                })
            ]);
            const balData = await balRes.json();
            const txData = await txRes.json();
            setStats({ balance: balData.walletBalance, points: balData.elitePoints });
            setTransactions(txData);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleTopUp = async () => {
        setIsToppingUp(true);
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/transactions/topup`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('vendorhub_token')}` 
                },
                body: JSON.stringify({ amount: 5000 }) // Simulated 5000 THB topup
            });
            if (res.ok) {
                alert("Simulated Top-up Successful! +฿5,000 added to your Elite Wallet.");
                fetchData();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsToppingUp(false);
        }
    };

    if (loading) return <Spinner />;

    return (
        <div className="page-container animate-fade-in" style={{ maxWidth: '1000px' }}>
            <header className="page-header">
                <div>
                    <h1 className="page-title">{t('hub_discounts')?.replace('Discount Hub', 'Wallet') || 'Elite Global Wallet'}</h1>
                    <p className="page-subtitle">{t('hub_discounts_desc')}</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ padding: '8px 16px', background: '#fef3c7', borderRadius: '8px', color: '#92400e', fontWeight: 800, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #fde68a' }}>
                        <Award size={18} />
                        ELITE RANK: {stats.points > 1000 ? 'GOLD' : 'MEMBER'}
                    </div>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                {/* Main Wallet Card */}
                <div className="card" style={{ 
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', 
                    color: 'white', 
                    padding: '32px', 
                    position: 'relative',
                    overflow: 'hidden',
                    border: 'none'
                }}>
                    <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '200px', height: '200px', background: 'var(--teal)', opacity: 0.1, borderRadius: '50%', filter: 'blur(40px)' }}></div>
                    <Wallet size={32} color="var(--teal)" style={{ marginBottom: '20px' }} />
                    <h3 style={{ fontSize: '0.9rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px', fontWeight: 600 }}>{t('subtotal')?.replace('Subtotal', 'Available Balance') || 'Available Balance'}</h3>
                    <div style={{ fontSize: '2.8rem', fontWeight: 900, marginBottom: '24px' }}>
                        {formatPrice(stats.balance)}
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button 
                            className="btn btn-teal" 
                            onClick={handleTopUp}
                            disabled={isToppingUp}
                            style={{ flex: 1, height: '48px', fontWeight: 800 }}
                        >
                            <Plus size={18} /> {isToppingUp ? t('loading') : (t('add_funds') || 'Add Funds')}
                        </button>
                        <button className="btn btn-secondary" style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' }}>
                            <CreditCard size={18} /> {t('withdraw') || 'Withdraw'}
                        </button>
                    </div>
                </div>

                {/* Info Card: Elite Points */}
                <div className="card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: 'white' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <div style={{ padding: '10px', background: 'var(--teal-light)', borderRadius: '12px', color: 'var(--teal)' }}>
                            <Zap size={24} />
                        </div>
                        <h3 style={{ margin: 0, fontWeight: 800 }}>Elite Loyalty Points</h3>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text)', marginBottom: '8px' }}>
                        {stats.points.toLocaleString()} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>PTS</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
                        Earn 1 point for every ฿100 spent. Points can be redeemed for global shipping vouchers.
                    </p>
                    <button className="btn btn-sm btn-secondary" style={{ marginTop: '20px', alignSelf: 'flex-start' }}>Redeem Rewards</button>
                </div>
            </div>

            {/* Transaction History */}
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '20px' }}>{t('recent_activity')}</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <tr>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b' }}>{t('status')}</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b' }}>{t('date')}</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b' }}>{t('payment_method')}</th>
                                <th style={{ padding: '16px 24px', fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', textAlign: 'right' }}>{t('price')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No transactions recorded yet.</td>
                                </tr>
                            ) : (
                                transactions.map((tx) => (
                                    <tr key={tx._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '20px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ 
                                                    padding: '8px', 
                                                    borderRadius: '8px', 
                                                    background: tx.type === 'credit' ? '#dcfce7' : '#fee2e2',
                                                    color: tx.type === 'credit' ? '#166534' : '#991b1b'
                                                }}>
                                                    {tx.type === 'credit' ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                                                </div>
                                                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{tx.description}</div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                            {new Date(tx.createdAt).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '20px 24px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                            {tx.source}
                                        </td>
                                        <td style={{ 
                                            padding: '20px 24px', 
                                            textAlign: 'right', 
                                            fontWeight: 800, 
                                            fontSize: '1rem',
                                            color: tx.type === 'credit' ? '#16a34a' : '#dc2626'
                                        }}>
                                            {tx.type === 'credit' ? '+' : '-'}{formatPrice(tx.amount)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
