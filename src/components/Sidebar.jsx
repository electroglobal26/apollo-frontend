const SEARCH_ITEMS = [
  { id: 'search-people', label: 'People', color: 'var(--accent)', soft: 'var(--accent-soft)' },
  { id: 'search-companies', label: 'Companies', color: 'var(--green)', soft: 'var(--green-soft)' },
  { id: 'search-organizations', label: 'Organizations', color: 'var(--purple)', soft: 'var(--purple-soft)' },
]

const DB_ITEMS = [
  { id: 'db-people', label: 'People', color: 'var(--accent)', soft: 'var(--accent-soft)' },
  { id: 'db-companies', label: 'Companies', color: 'var(--green)', soft: 'var(--green-soft)' },
  { id: 'db-organizations', label: 'Organizations', color: 'var(--purple)', soft: 'var(--purple-soft)' },
]

const icons = {
  people: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  companies: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  organizations: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
}

export default function Sidebar({ activeView, onViewChange, counts }) {
  const navItem = (item, isActive) => (
    <div
      key={item.id}
      onClick={() => onViewChange(item.id)}
      style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '7px 10px', borderRadius: 6,
        fontSize: 12.5, cursor: 'pointer', marginBottom: 1,
        color: isActive ? item.color : 'var(--text2)',
        background: isActive ? item.soft : 'transparent',
        fontWeight: isActive ? 500 : 400,
        transition: 'all 0.15s'
      }}
      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--surface2)' }}
      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
    >
      <span style={{ opacity: 0.8 }}>{icons[item.label.toLowerCase()]}</span>
      {item.label}
      {counts[item.id] !== undefined && (
        <span style={{
          marginLeft: 'auto',
          background: isActive ? item.color : 'var(--surface3)',
          color: isActive ? '#fff' : 'var(--text2)',
          fontSize: 10, fontWeight: 600,
          padding: '1px 7px', borderRadius: 20,
          minWidth: 20, textAlign: 'center'
        }}>
          {counts[item.id] || 0}
        </span>
      )}
    </div>
  )

  return (
    <aside style={{
      position: 'fixed', left: 0, top: 0, bottom: 0,
      width: 'var(--sidebar-w)',
      background: 'var(--surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', zIndex: 200,
      overflowY: 'auto'
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 26, height: 26, background: 'var(--accent)',
            borderRadius: 6, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 12, color: '#fff', fontWeight: 700
          }}>O</div>
          OutreachOS
        </div>
        <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 3, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
          B2B Intelligence
        </div>
      </div>

      <nav style={{ padding: '10px 10px', flex: 1 }}>

        {/* Fresh Search section */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 9.5, color: 'var(--text3)',
          textTransform: 'uppercase', letterSpacing: 1,
          padding: '10px 10px 6px', fontWeight: 600
        }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          Fresh Search
        </div>
        {SEARCH_ITEMS.map(item => navItem(item, activeView === item.id))}

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--border)', margin: '12px 0' }} />

        {/* Database section */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 9.5, color: 'var(--text3)',
          textTransform: 'uppercase', letterSpacing: 1,
          padding: '2px 10px 6px', fontWeight: 600
        }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
          Database
        </div>
        {DB_ITEMS.map(item => navItem(item, activeView === item.id))}
      </nav>

      {/* Plan card */}
      <div style={{ padding: 12, borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 11 }}>
          <div style={{ fontSize: 9.5, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 3 }}>Apollo Plan</div>
          <div style={{ fontFamily: 'Syne', fontSize: 12.5, fontWeight: 700, color: 'var(--amber)', marginBottom: 7 }}>Free Tier</div>
          <div style={{ height: 3, background: 'var(--surface3)', borderRadius: 2, overflow: 'hidden', marginBottom: 4 }}>
            <div style={{ height: '100%', width: '95%', background: 'var(--amber)', borderRadius: 2 }} />
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--text2)' }}>95 / 100 credits</div>
        </div>
      </div>
    </aside>
  )
}