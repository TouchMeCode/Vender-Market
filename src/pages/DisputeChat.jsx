import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import pusher from '../pusher';
import { Send, AlertCircle, Shield, Gavel, ArrowLeft, MoreVertical } from 'lucide-react';
import Spinner from '../components/Spinner';

export default function DisputeChat() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { t, formatPrice } = useSettings();
    const [dispute, setDispute] = useState(null);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(true);
    const scrollRef = useRef();

    useEffect(() => {
        fetchDispute();

        // [Elite Phase F] Pusher Channel Subscription
        const channel = pusher.subscribe(`dispute-${id}`);

        channel.bind('new_dispute_message', (data) => {
            console.log("New message via Pusher:", data);
            setDispute(prev => ({
                ...prev,
                messages: [...prev.messages, data.message]
            }));
        });

        channel.bind('status_change', (data) => {
            console.log("Status update via Pusher:", data);
            fetchDispute();
        });

        return () => {
            channel.unbind_all();
            channel.unsubscribe();
        };
    }, [id]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [dispute?.messages]);

    const fetchDispute = () => {
        fetch(`${import.meta.env.VITE_API_URL}/disputes/${id}`, {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('vendorhub_token')}` }
        })
        .then(res => res.json())
        .then(data => {
            setDispute(data);
            setLoading(false);
        });
    };

    const handleSendMessage = async () => {
        if (!text.trim()) return;
        try {
            const token = localStorage.getItem('vendorhub_token');
            const res = await fetch(`${import.meta.env.VITE_API_URL}/disputes/${id}/messages`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ text })
            });
            if (res.ok) {
                setText("");
                // Real-time update will happen via Pusher
            }
        } catch (err) {
            console.error("Failed to send message", err);
        }
    };

    const handleEscalate = async () => {
        if (!window.confirm(t('confirm_escalate') || "Are you sure you want to escalate this to an Admin?")) return;
        try {
            const token = localStorage.getItem('vendorhub_token');
            const res = await fetch(`${import.meta.env.VITE_API_URL}/disputes/${id}/status`, {
                method: 'PATCH',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ status: 'admin_review' })
            });
            if (res.ok) {
                alert(t('escalated_success') || "Case escalated to Elite Mediation Bureau.");
                fetchDispute();
            }
        } catch (err) {
            console.error("Escalation failed", err);
        }
    };

    const handleResolve = () => {
        const outcome = prompt(t('enter_outcome_prompt') || "Enter resolution outcome (e.g. Full Refund, Item Re-sent):");
        if (!outcome) return;
        const notes = prompt(t('enter_notes_prompt') || "Enter administrative notes for both parties:");
        
        const token = localStorage.getItem('vendorhub_token');
        fetch(`${import.meta.env.VITE_API_URL}/disputes/${id}/resolve`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ outcome, notes })
        })
        .then(res => {
            if (res.ok) fetchDispute();
            else alert(t('resolve_failed') || "Failed to resolve case.");
        });
    };

    if (loading) return <Spinner />;

    return (
        <div className="page-container" style={{ maxWidth: '900px', height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
            <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
                {/* Chat Header */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button onClick={() => navigate('/support')} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }}>
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>{t('case_ref') || 'Case'}: {dispute.reason}</h2>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                                {t('order_ref') || 'Order'} #{dispute.order?._id.slice(-8).toUpperCase()} | {formatPrice(dispute.order?.totalPrice)}
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        {dispute.status !== 'admin_review' && dispute.status !== 'resolved' && (
                            <button onClick={handleEscalate} className="btn btn-sm btn-danger" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <Shield size={14} /> {t('escalate') || 'Escalate to Admin'}
                            </button>
                        )}
                        {user?.role === 'admin' && dispute.status === 'admin_review' && (
                            <button className="btn btn-sm btn-teal" onClick={handleResolve}>
                                <Gavel size={14} /> {t('resolve_case') || 'Resolve Case'}
                            </button>
                        )}
                    </div>
                </div>

                {/* Message Log */}
                <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#fff' }}>
                    <div style={{ textAlign: 'center', padding: '20px', background: '#fefce8', borderRadius: '12px', border: '1px solid #fef08a', marginBottom: '10px' }}>
                        <AlertCircle size={20} style={{ margin: '0 auto 8px', color: '#854d0e' }} />
                        <p style={{ fontSize: '0.85rem', color: '#854d0e', margin: 0, fontWeight: 600 }}>
                            {t('mediation_notice') || 'This is a secure marketplace mediation channel. Keep all evidence and screenshots here.'}
                        </p>
                    </div>

                    {dispute.messages.map((msg, idx) => {
                        const isMe = msg.sender === user?.id;
                        const isAdmin = msg.role === 'admin';
                        return (
                            <div key={idx} style={{ 
                                alignSelf: isMe ? 'flex-end' : 'flex-start',
                                maxWidth: '70%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: isMe ? 'flex-end' : 'flex-start'
                            }}>
                                <div style={{ 
                                    padding: '12px 18px', 
                                    borderRadius: '16px', 
                                    background: isAdmin ? '#f1f5f9' : (isMe ? 'var(--teal)' : '#f8fafc'),
                                    color: isMe ? 'white' : 'var(--text)',
                                    border: isAdmin ? '2px solid var(--teal)' : (isMe ? 'none' : '1px solid #e2e8f0'),
                                    fontSize: '0.95rem',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                }}>
                                    {isAdmin && <div style={{ fontSize: '0.7rem', fontWeight: 900, marginBottom: '4px', color: 'var(--teal)' }}>{t('admin_mediator') || 'ELITE ADMIN MEDIATOR'}</div>}
                                    {msg.text}
                                </div>
                                <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '4px' }}>
                                    {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* Chat Input */}
                <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <input 
                            type="text" 
                            placeholder={t('type_message_placeholder') || "Type a message to resolve this issue..."} 
                            value={text} 
                            onChange={(e) => setText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            style={{ flex: 1, padding: '12px 20px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '0.95rem' }}
                        />
                        <button 
                            onClick={handleSendMessage}
                            className="btn btn-teal" 
                            style={{ width: '48px', height: '48px', borderRadius: '12px', padding: 0 }}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
