import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import api from '../services/api';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function PublicSignPage() {
    const { token } = useParams();
    const [stage, setStage] = useState('loading'); // loading | ready | success | error
    const [docInfo, setDocInfo] = useState(null);
    const [signatureText, setSignatureText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [numPages, setNumPages] = useState(null);

    useEffect(() => {
        const verify = async () => {
            try {
                const res = await api.get(`/sign/${token}`);
                setDocInfo(res.data);
                setStage('ready');
            } catch (err) {
                setErrorMsg(err.response?.data?.message || 'Invalid or expired signing link.');
                setStage('error');
            }
        };
        verify();
    }, [token]);

    const handleSign = async (e) => {
        e.preventDefault();
        if (!signatureText.trim()) return setErrorMsg('Please type your full name as signature.');
        setErrorMsg('');
        setSubmitting(true);
        try {
            await api.post(`/sign/${token}`, { signatureText: signatureText.trim() });
            setStage('success');
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Error submitting signature.');
        } finally {
            setSubmitting(false);
        }
    };

    // Loading
    if (stage === 'loading') return (
        <div className="gradient-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}>
                <div className="spinner" style={{ margin: '0 auto', width: '36px', height: '36px', borderWidth: '3px' }} />
                <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Verifying signing link…</p>
            </div>
        </div>
    );

    // Error
    if (stage === 'error') return (
        <div className="gradient-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div className="glass-card animate-fadeInUp" style={{ maxWidth: '420px', width: '100%', padding: '2.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>⛔</div>
                <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.3rem', fontWeight: '800', color: '#f87171' }}>Link Invalid</h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{errorMsg}</p>
            </div>
        </div>
    );

    // Success
    if (stage === 'success') return (
        <div className="gradient-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <div className="glass-card animate-fadeInUp" style={{ maxWidth: '480px', width: '100%', padding: '2.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem', animation: 'pulse-glow 2s ease-in-out infinite' }}>🎉</div>
                <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem', fontWeight: '800', background: 'linear-gradient(135deg,#34d399,#67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Document Signed!
                </h2>
                <p style={{ margin: '0 0 1.5rem', color: 'var(--text-secondary)' }}>
                    Your signature has been applied to <strong style={{ color: 'var(--text-primary)' }}>{docInfo?.document?.fileName}</strong> and a signed PDF has been generated.
                </p>
                <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '12px', padding: '1.25rem', textAlign: 'left' }}>
                    <div style={{ fontWeight: '600', fontSize: '0.85rem', color: '#34d399', marginBottom: '0.5rem' }}>✅ What happens next</div>
                    <ul style={{ margin: 0, padding: '0 0 0 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <li>The document owner has been notified</li>
                        <li>A digitally signed PDF is ready for download</li>
                        <li>This action is recorded in the immutable audit trail</li>
                    </ul>
                </div>
                <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>You may safely close this tab.</p>
            </div>
        </div>
    );

    // Ready — sign form
    const pdfPreviewUrl = `/api/sign/${token}/file`;

    return (
        <div className="gradient-bg" style={{ minHeight: '100vh' }}>
            {/* Header */}
            <div style={{ borderBottom: '1px solid var(--border)', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(8px)', position: 'sticky', top: 0, zIndex: 10 }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg,#4f46e5,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                </div>
                <div>
                    <div style={{ fontWeight: '700', fontSize: '1rem' }}>DocSign</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>You have been invited to sign a document</div>
                </div>
                <div style={{ marginLeft: 'auto', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '8px', padding: '0.3rem 0.75rem', color: '#fbbf24', fontSize: '0.75rem', fontWeight: '600' }}>
                    ⏱️ Link expires in 24h
                </div>
            </div>

            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'start' }}>
                {/* PDF Preview */}
                <div className="glass-card" style={{ padding: '1.25rem', overflow: 'auto' }}>
                    <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-secondary)' }}>📄 DOCUMENT PREVIEW</h3>
                    <div style={{ fontWeight: '600', marginBottom: '1rem' }}>{docInfo?.document?.fileName}</div>
                    <Document
                        file={pdfPreviewUrl}
                        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                        loading={<div style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></div>}
                    >
                        {Array.from(new Array(numPages), (_, i) => (
                            <div key={i + 1} style={{ marginBottom: '1rem' }}>
                                <Page pageNumber={i + 1} width={Math.min(window.innerWidth - 440, 650)} />
                            </div>
                        ))}
                    </Document>
                </div>

                {/* Sign Form */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: '80px' }}>
                    <div className="glass-card" style={{ padding: '1.75rem' }}>
                        <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.1rem', fontWeight: '700' }}>✍️ Sign this Document</h3>
                        <p style={{ margin: '0 0 1.25rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            Signing as <strong style={{ color: 'var(--primary-light)' }}>{docInfo?.signerEmail}</strong>
                        </p>

                        <form onSubmit={handleSign} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                            <div>
                                <label className="form-label">Your Full Name (as signature)</label>
                                <input
                                    className="form-input"
                                    type="text"
                                    placeholder="e.g. John A. Doe"
                                    value={signatureText}
                                    onChange={e => setSignatureText(e.target.value)}
                                    required
                                    style={{ fontSize: '1.1rem', fontStyle: 'italic' }}
                                />
                                {signatureText && (
                                    <div style={{ marginTop: '0.5rem', padding: '0.6rem 1rem', background: 'rgba(79,70,229,0.08)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '8px', fontStyle: 'italic', fontWeight: '600', color: 'var(--primary-light)', fontSize: '1.05rem' }}>
                                        {signatureText}
                                    </div>
                                )}
                            </div>

                            {errorMsg && (
                                <div className="alert alert-error">
                                    <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                    {errorMsg}
                                </div>
                            )}

                            <button type="submit" className="btn btn-success btn-lg pulse-glow" disabled={submitting} style={{ justifyContent: 'center' }}>
                                {submitting ? <><div className="spinner" />Applying Signature…</> : '✅ Sign Document'}
                            </button>
                        </form>
                    </div>

                    <div className="glass-card" style={{ padding: '1.25rem' }}>
                        <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Security Notice</h4>
                        {[
                            { icon: '🔒', text: 'Your signature is cryptographically linked to this document' },
                            { icon: '📋', text: 'This signing action is permanently recorded in the audit trail' },
                            { icon: '🌐', text: 'Your IP address is logged for legal compliance' },
                            { icon: '⚡', text: 'This link can only be used once' }
                        ].map((item, i) => (
                            <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.6rem', fontSize: '0.8rem', color: 'var(--text-secondary)', alignItems: 'flex-start' }}>
                                <span>{item.icon}</span>
                                <span>{item.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
