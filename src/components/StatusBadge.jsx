export default function StatusBadge({ status }) {
    const config = {
        draft: {
            label: 'Draft',
            className: 'badge badge-draft',
            dot: '⚪'
        },
        pending: {
            label: 'Pending',
            className: 'badge badge-pending',
            dot: '🟡'
        },
        signed: {
            label: 'Signed',
            className: 'badge badge-signed',
            dot: '🟢'
        }
    };

    const { label, className, dot } = config[status] || config.draft;

    return (
        <span className={className}>
            <svg
                width="6" height="6" viewBox="0 0 6 6" fill="currentColor"
                style={{ opacity: 0.8 }}
            >
                <circle cx="3" cy="3" r="3" />
            </svg>
            {label}
        </span>
    );
}
