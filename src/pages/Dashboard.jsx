import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import Toast from '../components/Toast'
import { useToast } from '../hooks/useToast'

// Fresh Search components
import PeopleSearch from '../components/FreshSearch/PeopleSearch'
import CompaniesSearch from '../components/FreshSearch/CompaniesSearch'
import OrganizationsSearch from '../components/FreshSearch/OrganizationsSearch'

// Database components
import PeopleDB from '../components/Database/PeopleDB'
import CompaniesDB from '../components/Database/CompaniesDB'
import OrganizationsDB from '../components/Database/OrganizationsDB'

const VIEW_CONFIG = {
  'search-people':        { label: 'People Search',          section: 'Fresh Search', color: 'var(--accent)', soft: 'var(--accent-soft)' },
  'search-companies':     { label: 'Companies Search',       section: 'Fresh Search', color: 'var(--green)',  soft: 'var(--green-soft)' },
  'search-organizations': { label: 'Organization Enrich',    section: 'Fresh Search', color: 'var(--purple)', soft: 'var(--purple-soft)' },
  'db-people':            { label: 'People Database',        section: 'Database',     color: 'var(--accent)', soft: 'var(--accent-soft)' },
  'db-companies':         { label: 'Companies Database',     section: 'Database',     color: 'var(--green)',  soft: 'var(--green-soft)' },
  'db-organizations':     { label: 'Organizations Database', section: 'Database',     color: 'var(--purple)', soft: 'var(--purple-soft)' },
}

export default function Dashboard() {
  const [view, setView] = useState('search-people')
  const { toasts, toast } = useToast()

  const config = VIEW_CONFIG[view]

  const renderContent = () => {
    switch (view) {
      case 'search-people':        return <PeopleSearch toast={toast} />
      case 'search-companies':     return <CompaniesSearch toast={toast} />
      case 'search-organizations': return <OrganizationsSearch toast={toast} />
      case 'db-people':            return <PeopleDB toast={toast} />
      case 'db-companies':         return <CompaniesDB toast={toast} />
      case 'db-organizations':     return <OrganizationsDB toast={toast} />
      default:                     return null
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar activeView={view} onViewChange={setView} counts={{}} />

      <main style={{ marginLeft: 'var(--sidebar-w)', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        {/* Topbar */}
        <div style={{
          height: 56, background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center',
          padding: '0 22px', gap: 10,
          position: 'sticky', top: 0, zIndex: 100
        }}>
          <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8 }}>
            {config.section}
          </div>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
          <div style={{ fontFamily: 'Syne', fontSize: 14.5, fontWeight: 700 }}>{config.label}</div>
          <div style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '3px 10px', borderRadius: 20,
            fontSize: 11, fontWeight: 500, marginLeft: 4,
            background: config.soft, color: config.color
          }}>
            {config.section === 'Fresh Search' ? 'Apollo API' : 'Supabase'}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {renderContent()}
        </div>
      </main>

      <Toast toasts={toasts} />
    </div>
  )
}