export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.total_records === 0) return null
  const { current_page: cp, total_pages: tp, total_records, from, to } = pagination

  const getRange = (c, t) => {
    if (t <= 7) return Array.from({ length: t }, (_, i) => i + 1)
    if (c <= 4) return [1, 2, 3, 4, 5, '...', t]
    if (c >= t - 3) return [1, '...', t-4, t-3, t-2, t-1, t]
    return [1, '...', c-1, c, c+1, '...', t]
  }

  const btn = (active, disabled = false) => ({
    minWidth: 26, height: 26, borderRadius: 5,
    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
    background: active ? 'var(--accent)' : 'transparent',
    color: active ? '#fff' : disabled ? 'var(--text3)' : 'var(--text2)',
    fontSize: 11.5, cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '0 6px', transition: 'all 0.15s',
    opacity: disabled && !active ? 0.3 : 1
  })

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '11px 14px', background: 'var(--surface2)', borderTop: '1px solid var(--border)'
    }}>
      <div style={{ fontSize: 11, color: 'var(--text3)' }}>
        Showing {from}–{to} of {total_records} · Page {cp} of {tp}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <button style={btn(false, cp <= 1)} disabled={cp <= 1} onClick={() => onPageChange(cp - 1)}>← Prev</button>
        {getRange(cp, tp).map((p, i) =>
          p === '...'
            ? <button key={i} style={{ ...btn(false, true), border: 'none', background: 'none' }} disabled>…</button>
            : <button key={p} style={btn(p === cp)} onClick={() => onPageChange(p)}>{p}</button>
        )}
        <button style={btn(false, cp >= tp)} disabled={cp >= tp} onClick={() => onPageChange(cp + 1)}>Next →</button>
      </div>
    </div>
  )
}