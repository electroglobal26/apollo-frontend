import { useState, useEffect, useRef } from 'react'
import { getCompanies } from '../../api'
import { exportToCSV, fetchAllForExport } from '../../utils/export'
import Pagination from '../Pagination'

const inp = { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 5, padding: '5px 9px', fontSize: 11.5, color: 'var(--text)', outline: 'none', width: 120 }
const sel = { ...inp, cursor: 'pointer', color: 'var(--text2)' }

export default function CompaniesDB({ toast }) {
  const [companies, setCompanies] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [filters, setFilters] = useState({ search: '', industry: '', location: '' })
  const timer = useRef(null)

  const load = async (pg = page, lim = limit, f = filters) => {
    setLoading(true)
    try {
      const params = { page: pg, limit: lim }
      if (f.search) params.search = f.search
      if (f.industry) params.industry = f.industry
      if (f.location) params.location = f.location
      const res = await getCompanies(params)
      setCompanies(res.data.data.companies || [])
      setPagination(res.data.data.pagination)
    } catch { toast('Failed to load companies', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [page, limit])

  const updateFilter = (key, val) => {
    const f = { ...filters, [key]: val }
    setFilters(f)
    setPage(1)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => load(1, limit, f), 500)
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const clean = {}
      if (filters.search) clean.search = filters.search
      if (filters.industry) clean.industry = filters.industry
      if (filters.location) clean.location = filters.location
      const all = await fetchAllForExport(getCompanies, clean)
      if (!all.length) { toast('No data to export', 'error'); return }
      exportToCSV(all.map(({ id, ...r }) => r), 'companies_database')
      toast(`Exported ${all.length} companies`, 'success')
    } catch { toast('Export failed', 'error') }
    finally { setExporting(false) }
  }

  return (
    <div style={{ animation: 'fadeIn 0.2s ease' }}>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', margin: '14px 22px 0', padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Filter:</span>
          <input style={{ ...inp, width: 150 }} placeholder="company name..." value={filters.search} onChange={e => updateFilter('search', e.target.value)} />
          <input style={inp} placeholder="industry..." value={filters.industry} onChange={e => updateFilter('industry', e.target.value)} />
          <input style={inp} placeholder="location..." value={filters.location} onChange={e => updateFilter('location', e.target.value)} />
          <button onClick={() => { const f = { search: '', industry: '', location: '' }; setFilters(f); setPage(1); load(1, limit, f) }} style={{ fontSize: 11, color: 'var(--red)', background: 'none', border: 'none', cursor: 'pointer', opacity: 0.7 }}>Clear</button>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            <select style={{ ...sel, width: 60 }} value={limit} onChange={e => { setLimit(Number(e.target.value)); setPage(1) }}>
              <option value={10}>10</option><option value={20}>20</option><option value={50}>50</option><option value={100}>100</option>
            </select>
            <button onClick={handleExport} disabled={exporting} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 6, fontSize: 11.5, cursor: exporting ? 'not-allowed' : 'pointer', border: '1px solid rgba(45,206,137,0.3)', background: 'var(--green-soft)', color: 'var(--green)', fontFamily: 'Epilogue', opacity: exporting ? 0.6 : 1 }}>
              {exporting ? <div style={{ width: 10, height: 10, border: '1.5px solid rgba(45,206,137,0.3)', borderTopColor: 'var(--green)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} /> : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>}
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: '10px 22px 8px', fontSize: 11.5, color: 'var(--text3)' }}>
        {pagination ? pagination.total_records > 0 ? `Showing ${pagination.from}–${pagination.to} of ${pagination.total_records} companies` : 'No companies found' : 'Loading...'}
      </div>

      <div style={{ padding: '0 22px 24px' }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)' }}>
              {['Company','Industry','Employees','Revenue','Location','Founded','Phone','LinkedIn'].map(h => (
                <th key={h} style={{ padding: '9px 13px', textAlign: 'left', fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.6, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ padding: 60, textAlign: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 20, height: 20, border: '2px solid var(--border2)', borderTopColor: 'var(--green)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>Loading...</div>
                  </div>
                </td></tr>
              ) : !companies.length ? (
                <tr><td colSpan={8} style={{ padding: 60, textAlign: 'center' }}>
                  <div style={{ fontSize: 22, opacity: 0.18, marginBottom: 8 }}>◎</div>
                  <div style={{ fontFamily: 'Syne', fontSize: 13.5, fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>No companies in database</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text3)' }}>Go to Fresh Search → Companies to search and save</div>
                </td></tr>
              ) : companies.map((c, i) => (
                <tr key={c.apollo_id} style={{ animation: `rowIn 0.2s ease ${i*22}ms both` }}>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--green)', flexShrink: 0 }} />
                      <span style={{ fontSize: 12.5, fontWeight: 500 }}>{c.name || '—'}</span>
                    </div>
                  </td>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)', fontSize: 11.5, color: 'var(--text2)' }}>{c.industry || '—'}</td>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)', fontSize: 11.5 }}>{c.employee_count?.toLocaleString() || '—'}</td>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)', fontSize: 11.5, color: 'var(--green)' }}>{c.annual_revenue || '—'}</td>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)', fontSize: 11, color: 'var(--text2)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.location || '—'}</td>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)', fontSize: 11.5 }}>{c.founded_year || '—'}</td>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)', fontSize: 11.5 }}>{c.phone || '—'}</td>
                  <td style={{ padding: '10px 13px', borderBottom: '1px solid var(--border)' }}>{c.linkedin ? <a href={`https://${c.linkedin.replace(/^https?:\/\//,'')}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', fontSize: 11, textDecoration: 'none' }}>↗ View</a> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination pagination={pagination} onPageChange={(p) => { setPage(p); load(p, limit, filters) }} />
        </div>
      </div>
    </div>
  )
}