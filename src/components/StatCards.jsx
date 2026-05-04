export default function StatCards({ stats, tab }) {
  const cards = [
    { label: 'Total Records', value: stats.total, color: 'var(--accent)', top: 'var(--accent)' },
    { label: tab === 'people' ? 'Revealed' : 'With Phone', value: stats.stat2, color: 'var(--green)', top: 'var(--green)' },
    { label: tab === 'people' ? 'Hidden' : 'No Phone', value: stats.stat3, color: 'var(--amber)', top: 'var(--amber)' },
    { label: 'Current Page', value: stats.page, color: 'var(--purple)', top: 'var(--purple)' },
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, padding: '16px 22px 0' }}>
      {cards.map((c, i) => (
        <div key={i} style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', padding: 14, position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: c.top }} />
          <div style={{ fontSize: 10.5, color: 'var(--text2)', marginBottom: 5 }}>{c.label}</div>
          <div style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800, letterSpacing: -1, color: c.color }}>
            {c.value ?? '—'}
          </div>
        </div>
      ))}
    </div>
  )
}