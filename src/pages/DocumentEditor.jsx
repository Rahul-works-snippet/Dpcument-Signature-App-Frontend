import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import api from '../services/api';
import Navbar from '../components/Navbar';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const CANVAS_WIDTH = 800;

export default function DocumentEditor() {
    const { docId } = useParams();
    const navigate = useNavigate();
    const [numPages, setNumPages] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [doc, setDoc] = useState(null);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [sigBox, setSigBox] = useState(null); // {x,y,width,height,startX,startY,drawing}
    const [isDrawing, setIsDrawing] = useState(false);
    const [signerEmail, setSignerEmail] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const containerRef = useRef(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchDoc = async () => {
            try {
                const res = await api.get(`/docs/${docId}`);
                setDoc(res.data.document);
                setPdfUrl(`/api/docs/file/${docId}`);
            } catch (err) {
                setError('Document not found or access denied.');
            } finally {
                setLoading(false);
            }
        };
        fetchDoc();
    }, [docId]);

    const getRelativePos = useCallback((e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return { x: 0, y: 0 };
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }, []);

    const handleMouseDown = (e) => {
        if (doc?.status === 'signed') return;
        const pos = getRelativePos(e);
        setIsDrawing(true);
        setSigBox({ x: pos.x, y: pos.y, width: 0, height: 0, startX: pos.x, startY: pos.y });
    };

    const handleMouseMove = (e) => {
        if (!isDrawing || !sigBox) return;
        const pos = getRelativePos(e);
        setSigBox(prev => ({
            ...prev,
            x: Math.min(pos.x, prev.startX),
            y: Math.min(pos.y, prev.startY),
            width: Math.abs(pos.x - prev.startX),
            height: Math.abs(pos.y - prev.startY)
        }));
    };

    const handleMouseUp = () => {
        setIsDrawing(false);
        if (sigBox && (sigBox.width < 20 || sigBox.height < 10)) {
            setSigBox(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!sigBox || sigBox.width < 20) return setError('Please draw a signature box on the PDF.');
        if (!signerEmail.trim()) return setError('Please enter the signer\'s email address.');
        setError('');
        setSaving(true);
        try {
            await api.post('/signatures', {
                documentId: docId,
                page: currentPage,
                x: sigBox.x,
                y: sigBox.y,
                width: sigBox.width,
                height: sigBox.height,
                signerEmail: signerEmail.trim()
            });
            setSuccess('✅ Signature field added! Document is now pending signing.');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Error saving signature field.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="gradient-bg" style={{ minHeight: '100vh' }}>
            <Navbar />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="spinner" style={{ margin: '0 auto', width: '36px', height: '36px', borderWidth: '3px' }} />
                    <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Loading document…</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="gradient-bg" style={{ minHeight: '100vh' }}>
            <Navbar />
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem' }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', padding: 0 }}>
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                        Back
                    </button>
                    <div>
                        <h1 style={{ margin: '0', fontSize: '1.4rem', fontWeight: '800' }}>Document Editor</h1>
                        <p style={{ margin: '0', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{doc?.fileName}</p>
                    </div>
                    {doc?.status === 'signed' && (
                        <span style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '6px', padding: '0.25rem 0.75rem', fontSize: '0.8rem', fontWeight: '600' }}>
                            🔒 Signed — Read Only
                        </span>
                    )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', alignItems: 'start' }}>
                    {/* PDF Canvas */}
                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                        {/* Page controls */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
                            <button className="btn btn-secondary btn-sm" disabled={currentPage <= 1} onClick={() => setCurrentPage(p => p - 1)}>← Prev</button>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Page {currentPage} of {numPages || '?'}</span>
                            <button className="btn btn-secondary btn-sm" disabled={currentPage >= numPages} onClick={() => setCurrentPage(p => p + 1)}>Next →</button>
                        </div>

                        <div style={{ padding: '1rem', overflow: 'auto' }}>
                            {doc?.status !== 'signed' && (
                                <div className="alert alert-info" style={{ marginBottom: '0.75rem', fontSize: '0.8rem' }}>
                                    🖱️ Click and drag on the PDF to draw a signature box
                                </div>
                            )}

                            <div
                                ref={containerRef}
                                style={{ position: 'relative', display: 'inline-block', cursor: doc?.status === 'signed' ? 'default' : 'crosshair', userSelect: 'none' }}
                                onMouseDown={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                onMouseLeave={handleMouseUp}
                            >
                                {pdfUrl && (
                                    <Document
                                        file={{ url: pdfUrl, httpHeaders: { Authorization: `Bearer ${token}` } }}
                                        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                                        loading={<div style={{ width: CANVAS_WIDTH + 'px', height: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="spinner" /></div>}
                                    >
                                        <Page pageNumber={currentPage} width={CANVAS_WIDTH} />
                                    </Document>
                                )}

                                {/* Signature box overlay */}
                                {sigBox && sigBox.width > 5 && (
                                    <div style={{
                                        position: 'absolute',
                                        left: sigBox.x + 'px',
                                        top: sigBox.y + 'px',
                                        width: sigBox.width + 'px',
                                        height: sigBox.height + 'px',
                                        border: '2px solid #818cf8',
                                        background: 'rgba(99,102,241,0.12)',
                                        borderRadius: '4px',
                                        pointerEvents: 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}>
                                        <span style={{ fontSize: '0.7rem', color: '#818cf8', fontWeight: '600', pointerEvents: 'none' }}>✍️ Signature</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar form */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                            <h3 style={{ margin: '0 0 1.25rem', fontSize: '1rem', fontWeight: '700' }}>✍️ Signature Field</h3>

                            {success && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{success}</div>}
                            {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

                            {doc?.status === 'signed' ? (
                                <div className="alert alert-info">This document has been signed and cannot be modified.</div>
                            ) : (
                                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div>
                                        <label className="form-label">Current Page</label>
                                        <div style={{ background: 'rgba(15,23,42,0.6)', borderRadius: '8px', padding: '0.6rem 1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Page {currentPage}</div>
                                    </div>

                                    <div>
                                        <label className="form-label">Signature Box</label>
                                        {sigBox && sigBox.width > 20 ? (
                                            <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '0.6rem 0.85rem', fontSize: '0.8rem', color: '#34d399' }}>
                                                ✅ Box drawn ({Math.round(sigBox.width)}×{Math.round(sigBox.height)}px)
                                                <button type="button" onClick={() => setSigBox(null)} style={{ display: 'block', marginTop: '0.4rem', background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.75rem', padding: 0 }}>✕ Remove</button>
                                            </div>
                                        ) : (
                                            <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '8px', padding: '0.6rem 0.85rem', fontSize: '0.8rem', color: '#fbbf24' }}>
                                                ⬆️ Draw a box on the PDF
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="form-label">Signer's Email</label>
                                        <input className="form-input" type="email" placeholder="signer@example.com"
                                            value={signerEmail} onChange={e => setSignerEmail(e.target.value)} required />
                                    </div>

                                    <button type="submit" className="btn btn-primary" disabled={saving} style={{ justifyContent: 'center' }}>
                                        {saving ? <><div className="spinner" />Saving…</> : '💾 Save Signature Field'}
                                    </button>
                                </form>
                            )}
                        </div>

                        {/* Instructions */}
                        <div className="glass-card" style={{ padding: '1.25rem' }}>
                            <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>HOW IT WORKS</h4>
                            {['1. Draw a box on the PDF where the signature should go', '2. Enter the signer\'s email address', '3. Save the signature field', '4. Go back to Dashboard → Generate Link', '5. Share the link with the signer'].map((step, i) => (
                                <div key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem' }}>
                                    <span style={{ color: 'var(--primary-light)', fontWeight: '600', flexShrink: 0 }}>{i + 1}.</span>
                                    {step.replace(/^\d+\.\s/, '')}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
