import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function UploadPage() {
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFile = (f) => {
        if (f && f.type === 'application/pdf') {
            setFile(f);
            setError('');
        } else {
            setError('Only PDF files are allowed.');
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const f = e.dataTransfer.files[0];
        handleFile(f);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return setError('Please select a PDF file.');
        setLoading(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('pdf', file);
            await api.post('/docs/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed.');
        } finally {
            setLoading(false);
        }
    };

    const formatSize = (bytes) => (bytes / 1024 / 1024).toFixed(2) + ' MB';

    return (
        <div className="gradient-bg" style={{ minHeight: '100vh' }}>
            <Navbar />
            <div style={{ maxWidth: '640px', margin: '0 auto', padding: '2rem 1.5rem' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', marginBottom: '1.25rem', padding: 0 }}>
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                        Back to Dashboard
                    </button>
                    <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.6rem', fontWeight: '800' }}>Upload Document</h1>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Upload a PDF to begin the signature workflow</p>
                </div>

                <div className="glass-card" style={{ padding: '2rem' }}>
                    <form onSubmit={handleSubmit}>
                        {/* Drop zone */}
                        <div
                            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            onClick={() => document.getElementById('pdf-input').click()}
                            style={{
                                border: `2px dashed ${dragging ? 'var(--primary-light)' : file ? '#34d399' : 'var(--border)'}`,
                                borderRadius: '14px',
                                padding: '3rem 2rem',
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                background: dragging ? 'rgba(99,102,241,0.06)' : file ? 'rgba(16,185,129,0.04)' : 'rgba(15,23,42,0.4)',
                                marginBottom: '1.5rem'
                            }}
                        >
                            <input id="pdf-input" type="file" accept="application/pdf" style={{ display: 'none' }}
                                onChange={(e) => handleFile(e.target.files[0])} />

                            {file ? (
                                <>
                                    <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>✅</div>
                                    <p style={{ margin: '0 0 0.25rem', fontWeight: '600', color: '#34d399' }}>{file.name}</p>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{formatSize(file.size)}</p>
                                    <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }}
                                        style={{ marginTop: '0.75rem', background: 'none', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px', color: '#f87171', fontSize: '0.8rem', padding: '0.3rem 0.75rem', cursor: 'pointer' }}>
                                        Remove
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📄</div>
                                    <p style={{ margin: '0 0 0.25rem', fontWeight: '600', fontSize: '1rem' }}>Drop your PDF here</p>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>or click to browse · Max 20MB</p>
                                </>
                            )}
                        </div>

                        {error && (
                            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                {error}
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading || !file}
                            style={{ width: '100%', justifyContent: 'center' }}>
                            {loading ? <><div className="spinner" />Uploading…</> : '⬆️ Upload PDF'}
                        </button>
                    </form>
                </div>

                {/* Info cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginTop: '1.5rem' }}>
                    {[
                        { icon: '🔒', title: 'Secure', desc: 'Files stored securely on server' },
                        { icon: '📋', title: 'Audited', desc: 'Every action is logged' },
                        { icon: '✍️', title: 'Sign-ready', desc: 'Add signature fields after upload' }
                    ].map(item => (
                        <div key={item.title} className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{item.icon}</div>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem', marginBottom: '0.25rem' }}>{item.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.desc}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
