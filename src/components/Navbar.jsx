import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const navLinks = [
        { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
        { path: '/upload', label: 'Upload', icon: '⬆️' }
    ];

    return (
        <nav style={{
            borderBottom: '1px solid var(--border)',
            padding: '0 1.5rem',
            height: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(12px)',
            position: 'sticky',
            top: 0,
            zIndex: 50
        }}>
            {/* Brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                    width: '32px', height: '32px',
                    borderRadius: '9px',
                    background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(79,70,229,0.35)'
                }}>
                    <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <span style={{ fontWeight: '800', fontSize: '1.1rem', background: 'linear-gradient(135deg, #818cf8, #67e8f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    DocSign
                </span>
            </div>

            {/* Nav links */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                {navLinks.map(link => (
                    <button key={link.path}
                        onClick={() => navigate(link.path)}
                        style={{
                            background: location.pathname === link.path ? 'rgba(99,102,241,0.15)' : 'none',
                            border: location.pathname === link.path ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                            borderRadius: '8px',
                            padding: '0.4rem 0.85rem',
                            cursor: 'pointer',
                            color: location.pathname === link.path ? 'var(--primary-light)' : 'var(--text-secondary)',
                            fontSize: '0.85rem',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            transition: 'all 0.15s'
                        }}>
                        {link.icon} {link.label}
                    </button>
                ))}
            </div>

            {/* Right — user + logout */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                    background: 'rgba(99,102,241,0.12)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: '8px',
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'linear-gradient(135deg, #4f46e5, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: '700', color: 'white' }}>
                        {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span>{user.name || 'User'}</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                </button>
            </div>
        </nav>
    );
}
