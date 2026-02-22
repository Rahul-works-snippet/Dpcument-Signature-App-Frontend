import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function AuthPage() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [form, setForm] = useState({ name: '', email: '', password: '' });

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            let res;
            if (isLogin) {
                res = await api.post('/auth/login', { email: form.email, password: form.password });
            } else {
                res = await api.post('/auth/register', { name: form.name, email: form.email, password: form.password });
                // After register, auto-login
                res = await api.post('/auth/login', { email: form.email, password: form.password });
            }
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="gradient-bg flex items-center justify-center min-h-screen p-4">
            {/* Decorative blobs */}
            <div style={{ position: 'fixed', top: '-15%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle,rgba(79,70,229,0.15),transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'fixed', bottom: '-15%', right: '-10%', width: '450px', height: '450px', background: 'radial-gradient(circle,rgba(6,182,212,0.1),transparent 70%)', pointerEvents: 'none' }} />

            <div className="glass-card animate-fadeInUp" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem' }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', background: 'linear-gradient(135deg,#4f46e5,#06b6d4)', borderRadius: '16px', marginBottom: '1rem', boxShadow: '0 8px 24px rgba(79,70,229,0.4)' }}>
                        <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: '800', margin: '0 0 0.25rem', background: 'linear-gradient(135deg,#818cf8,#67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>DocSign</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>Secure document signing platform</p>
                </div>

                {/* Toggle */}
                <div style={{ display: 'flex', background: 'rgba(15,23,42,0.6)', borderRadius: '10px', padding: '4px', marginBottom: '1.75rem' }}>
                    {['Login', 'Register'].map(tab => (
                        <button key={tab} onClick={() => { setIsLogin(tab === 'Login'); setError(''); }}
                            style={{
                                flex: 1, padding: '0.5rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem', transition: 'all 0.2s',
                                background: (isLogin === (tab === 'Login')) ? 'linear-gradient(135deg,#4f46e5,#6366f1)' : 'transparent',
                                color: (isLogin === (tab === 'Login')) ? 'white' : 'var(--text-secondary)',
                                boxShadow: (isLogin === (tab === 'Login')) ? '0 4px 12px rgba(79,70,229,0.3)' : 'none'
                            }}>
                            {tab}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                    {!isLogin && (
                        <div>
                            <label className="form-label">Full Name</label>
                            <input className="form-input" type="text" name="name" placeholder="John Doe"
                                value={form.name} onChange={handleChange} required={!isLogin} />
                        </div>
                    )}
                    <div>
                        <label className="form-label">Email Address</label>
                        <input className="form-input" type="email" name="email" placeholder="you@example.com"
                            value={form.email} onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="form-label">Password</label>
                        <input className="form-input" type="password" name="password" placeholder="••••••••"
                            value={form.password} onChange={handleChange} required minLength={6} />
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                            {error}
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary btn-lg pulse-glow" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: '0.25rem' }}>
                        {loading ? <><div className="spinner"></div> {isLogin ? 'Signing in…' : 'Creating account…'}</> : (isLogin ? '🔐 Sign In' : '🚀 Create Account')}
                    </button>
                </form>
            </div>
        </div>
    );
}
