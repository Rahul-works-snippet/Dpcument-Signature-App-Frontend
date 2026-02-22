import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [linkInfo, setLinkInfo] = useState(null); // { docId, link }
    const [auditLogs, setAuditLogs] = useState(null);
    const [auditDocName, setAuditDocName] = useState('');
    const [msg, setMsg] = useState('');

    useEffect(() => { fetchDocs(); }, []);

    const fetchDocs = async () => {
        try {
            const res = await api.get('/docs');
            setDocuments(res.data.documents);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const generateLink = async (doc) => {
        try {
            const res = await api.post('/signatures/link', { documentId: doc._id });
            const fullLink = `${window.location.origin}/sign/${res.data.token}`;
            setLinkInfo({ docId: doc._id, link: fullLink });
        } catch (err) {
            alert(err.response?.data?.message || 'Error generating link');
        }
    };

    const copyLink = () => {
        navigator.clipboard.writeText(linkInfo.link);
        setMsg('✅ Link copied to clipboard!');
        setTimeout(() => setMsg(''), 3000);
    };

    const viewAudit = async (doc) => {
        try {
            const res = await api.get(`/audit/${doc._id}`);
            setAuditLogs(res.data.logs);
            setAuditDocName(doc.fileName);
        } catch (err) {
            alert(err.response?.data?.message || 'Error fetching audit logs');
        }
    };

    const downloadSigned = async (doc) => {
        try {
            const res = await api.get(`/docs/file/${doc._id}`, { responseType: 'blob' });
            const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = `signed-${doc.fileName}`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            alert('Error downloading signed PDF');
        }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    return (
        <div className="gradient-bg" style={{ minHeight: '100vh' }}>
            <Navbar />
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.75rem', fontWeight: '800' }}>
                            👋 Welcome, <span style={{ background: 'linear-gradient(135deg,#818cf8,#67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{user.name}</span>
                        </h1>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{documents.length} document{documents.length !== 1 ? 's' : ''} in your workspace</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => navigate('/upload')}>
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                        Upload PDF
                    </button>
                </div>

                {msg && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{msg}</div>}

                {/* Documents table */}
                <div className="glass-card" style={{ overflow: 'hidden' }}>
                    {loading ? (
                        <div style={{ padding: '4rem', textAlign: 'center' }}>
                            <div className="spinner" style={{ margin: '0 auto', width: '32px', height: '32px', borderWidth: '3px' }} />
                            <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Loading documents…</p>
                        </div>
                    ) : documents.length === 0 ? (
                        <div style={{ padding: '5rem 2rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📂</div>
                            <h3 style={{ margin: '0 0 0.5rem', color: 'var(--text-secondary)' }}>No documents yet</h3>
                            <p style={{ color: 'var(--text-secondary)', margin: '0 0 1.5rem', fontSize: '0.875rem' }}>Upload your first PDF to get started</p>
                            <button className="btn btn-primary" onClick={() => navigate('/upload')}>Upload PDF</button>
                        </div>
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Document</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {documents.map(doc => (
                                    <tr key={doc._id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(79,70,229,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#818cf8" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{doc.fileName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{doc._id.slice(-8)}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td><StatusBadge status={doc.status} /></td>
                                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{formatDate(doc.createdAt)}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                {doc.status !== 'signed' && (
                                                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/editor/${doc._id}`)}>
                                                        ✍️ Add Signature
                                                    </button>
                                                )}
                                                {doc.status === 'pending' && (
                                                    <button className="btn btn-warning btn-sm" onClick={() => generateLink(doc)}>
                                                        🔗 Generate Link
                                                    </button>
                                                )}
                                                {doc.status === 'signed' && (
                                                    <button className="btn btn-success btn-sm" onClick={() => downloadSigned(doc)}>
                                                        ⬇️ Download Signed
                                                    </button>
                                                )}
                                                <button className="btn btn-sm" style={{ background: 'rgba(100,116,139,0.15)', color: '#94a3b8', border: '1px solid rgba(100,116,139,0.3)' }} onClick={() => viewAudit(doc)}>
                                                    📋 Audit
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Signing Link Modal */}
                {linkInfo && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
                        <div className="glass-card animate-fadeInUp" style={{ width: '100%', maxWidth: '520px', padding: '2rem' }}>
                            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', fontWeight: '700' }}>🔗 Signing Link Generated</h3>
                            <p style={{ color: 'var(--text-secondary)', margin: '0 0 1.25rem', fontSize: '0.875rem' }}>Share this link with the signer. It expires in <strong style={{ color: '#fbbf24' }}>24 hours</strong>.</p>
                            <div style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.85rem 1rem', wordBreak: 'break-all', fontSize: '0.8rem', color: 'var(--primary-light)', marginBottom: '1rem', fontFamily: 'monospace' }}>
                                {linkInfo.link}
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button className="btn btn-primary" style={{ flex: 1 }} onClick={copyLink}>📋 Copy Link</button>
                                <button className="btn btn-secondary" onClick={() => setLinkInfo(null)}>Close</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Audit Log Modal */}
                {auditLogs && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
                        <div className="glass-card animate-fadeInUp" style={{ width: '100%', maxWidth: '600px', padding: '2rem', maxHeight: '80vh', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <div>
                                    <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.2rem', fontWeight: '700' }}>📋 Audit Trail</h3>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{auditDocName}</p>
                                </div>
                                <button onClick={() => setAuditLogs(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.25rem' }}>✕</button>
                            </div>
                            {auditLogs.length === 0 ? (
                                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No audit logs yet.</p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                    {auditLogs.map((log, i) => (
                                        <div key={log._id} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'linear-gradient(135deg,#818cf8,#67e8f9)', flexShrink: 0, marginTop: '4px' }} />
                                                {i < auditLogs.length - 1 && <div style={{ width: '2px', flex: 1, background: 'var(--border)', margin: '4px 0' }} />}
                                            </div>
                                            <div style={{ paddingBottom: '1.25rem', flex: 1 }}>
                                                <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{log.action}</div>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '0.2rem' }}>
                                                    By {log.performedBy}{log.ipAddress ? ` · IP: ${log.ipAddress}` : ''} · {formatDate(log.timestamp)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
