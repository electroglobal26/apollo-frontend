export default function Toast({ toasts }) {
  return (
    <div style={{ position: 'fixed', bottom: 18, right: 18, zIndex: 999, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: 'var(--surface2)',
          border: '1px solid var(--border2)',
          borderLeft: `3px solid ${t.type === 'success' ? 'var(--green)' : t.type === 'error' ? 'var(--red)' : 'var(--accent)'}`,
          borderRadius: 'var(--radius)',
          padding: '10px 14px', fontSize: 12.5, color: 'var(--text)',
          display: 'flex', alignItems: 'center', gap: 8,
          minWidth: 220, maxWidth: 320,
          animation: 'slideIn 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          boxShadow: '0 4px 14px rgba(0,0,0,0.4)'
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
            background: t.type === 'success' ? 'var(--green)' : t.type === 'error' ? 'var(--red)' : 'var(--accent)'
          }} />
          {t.message}
        </div>
      ))}
    </div>
  )
}