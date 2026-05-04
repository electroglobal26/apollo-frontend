import { useState } from 'react'
import { searchPeople } from '../../api'
import { exportToCSV } from '../../utils/export'
import PersonPanel from '../PersonPanel'

const SENIORITIES = ['owner','founder','c_suite','partner','vp','head','director','manager','senior','entry','intern']
const EMPLOYEE_RANGES = [
  { label: 'Any', value: '' },
  { label: '1–10', value: '1,10' },
  { label: '11–50', value: '11,50' },
  { label: '51–200', value: '51,200' },
  { label: '201–500', value: '201,500' },
  { label: '501–1,000', value: '501,1000' },
  { label: '1,001–5,000', value: '1001,5000' },
  { label: '5,001–10,000', value: '5001,10000' },
  { label: '10,001+', value: '10001,50000' },
]
const SEN_BG = {
  vp:'rgba(255,94,94,0.1)', c_suite:'rgba(255,94,94,0.1)', director:'rgba(255,94,94,0.1)',
  head:'rgba(255,190,61,0.1)', partner:'rgba(255,190,61,0.1)', founder:'rgba(255,190,61,0.1)', owner:'rgba(255,190,61,0.1)',
  senior:'rgba(79,142,255,0.1)', manager:'rgba(79,142,255,0.1)',
  entry:'rgba(45,206,137,0.1)', intern:'rgba(45,206,137,0.1)',
}
const SEN_COLOR = {
  vp:'#ff5e5e', c_suite:'#ff5e5e', director:'#ff5e5e',
  head:'#ffbe3d', partner:'#ffbe3d', founder:'#ffbe3d', owner:'#ffbe3d',
  senior:'#4f8eff', manager:'#4f8eff',
  entry:'#2dce89', intern:'#2dce89',
}

function getInitials(name) {
  if (!name) return '?'
  const p = name.trim().split(' ').filter(Boolean)
  return p.length >= 2 ? (p[0][0]+p[1][0]).toUpperCase() : p[0][0].toUpperCase()
}

export default function PeopleSearch({ toast }) {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [stats, setStats] = useState(null)
  const [selectedPerson, setSelectedPerson] = useState(null)

  const [f, setF] = useState({
    q_keywords: '', person_titles: '', person_locations: '',
    person_seniorities: '', organization_locations: '',
    q_organization_domains_list: '', contact_email_status: '',
    organization_num_employees_ranges: '', per_page: 10,
  })

  const upd = (k, v) => setF(p => ({ ...p, [k]: v }))

  const buildBody = () => {
    const body = { page: 1, per_page: Number(f.per_page), filters: {} }
    if (f.q_keywords) body.q = f.q_keywords
    const fil = {}
    if (f.person_titles) fil.person_titles = f.person_titles.split(',').map(s => s.trim()).filter(Boolean)
    if (f.person_locations) fil.person_locations = f.person_locations.split(',').map(s => s.trim()).filter(Boolean)
    if (f.person_seniorities) fil.person_seniorities = [f.person_seniorities]
    if (f.organization_locations) fil.organization_locations = f.organization_locations.split(',').map(s => s.trim()).filter(Boolean)
    if (f.q_organization_domains_list) fil.q_organization_domains_list = f.q_organization_domains_list.split(',').map(s => s.trim()).filter(Boolean)
    if (f.contact_email_status) fil.contact_email_status = [f.contact_email_status]
    if (f.organization_num_employees_ranges) fil.organization_num_employees_ranges = [f.organization_num_employees_ranges]
    body.filters = fil
    return body
  }

  const handleSearch = async () => {
    if (!f.q_keywords && !f.person_titles && !f.person_locations && !f.person_seniorities) {
      toast('Enter at least a keyword, title, location, or seniority', 'error')
      return
    }
    setLoading(true); setResults([]); setStats(null); setSelectedPerson(null)
    try {
      const res = await searchPeople(buildBody())
      const d = res.data.data
      setResults(d.people || [])
      setStats(d.stats)
      toast(`Fetched ${d.stats?.total_fetched || 0} — Saved ${d.stats?.newly_saved || 0} new`, 'success')
    } catch (err) {
      toast(err?.response?.data?.message || 'Search failed', 'error')
    } finally { setLoading(false) }
  }

  const reset = () => {
    setF({ q_keywords: '', person_titles: '', person_locations: '', person_seniorities: '', organization_locations: '', q_organization_domains_list: '', contact_email_status: '', organization_num_employees_ranges: '', per_page: 10 })
    setResults([]); setStats(null); setSelectedPerson(null)
  }

  const safePerson = (p) => ({
    apollo_id: p.apollo_id || '',
    name: p.name || '',
    first_name: p.first_name || '',
    last_name: p.last_name || '',
    title: p.title || '',
    company: p.company || '',
    location: p.location || '',
    photo: p.photo || null,
    headline: p.headline || '',
    linkedin: p.linkedin || '',
    seniority: p.seniority || '',
    departments: p.departments || [],
    email: p.email || null,
    phone: p.phone || null,
    is_revealed: p.is_revealed || false,
    has_email: p.has_email || false,
    has_phone: p.has_phone || false,
  })

  const inp = { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 7, padding: '8px 12px', fontSize: 12.5, color: 'var(--text)', outline: 'none', width: '100%', height: 36, fontFamily: 'Epilogue' }
  const sel = { ...inp, cursor: 'pointer', color: 'var(--text2)' }
  const lbl = { fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4, display: 'block' }
  const grp = { display: 'flex', flexDirection: 'column' }

  return (
    <div style={{ animation: 'fadeIn 0.2s ease' }}>

      {/* Search Panel */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', margin: '16px 22px 0', padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700 }}>People Search</div>
          <div style={{ fontSize: 10, color: 'var(--text3)', background: 'var(--surface2)', border: '1px solid var(--border)', padding: '3px 9px', borderRadius: 20 }}>No credits consumed on search</div>
        </div>

        {/* Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 12 }}>
          <div style={grp}>
            <label style={lbl}>Keywords</label>
            <input style={inp} placeholder="product manager" value={f.q_keywords}
              onChange={e => upd('q_keywords', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()} />
          </div>
          <div style={grp}>
            <label style={lbl}>Job Titles <span style={{ fontWeight: 400, textTransform: 'none', fontSize: 9.5 }}>(comma separated)</span></label>
            <input style={inp} placeholder="Product Manager, VP Product" value={f.person_titles}
              onChange={e => upd('person_titles', e.target.value)} />
          </div>
          <div style={grp}>
            <label style={lbl}>Person Locations <span style={{ fontWeight: 400, textTransform: 'none', fontSize: 9.5 }}>(comma separated)</span></label>
            <input style={inp} placeholder="Bangalore, India" value={f.person_locations}
              onChange={e => upd('person_locations', e.target.value)} />
          </div>
        </div>

        {/* Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 12 }}>
          <div style={grp}>
            <label style={lbl}>Seniority Level</label>
            <select style={sel} value={f.person_seniorities} onChange={e => upd('person_seniorities', e.target.value)}>
              <option value="">Any seniority</option>
              {SENIORITIES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div style={grp}>
            <label style={lbl}>Company HQ Location</label>
            <input style={inp} placeholder="India, Bangalore" value={f.organization_locations}
              onChange={e => upd('organization_locations', e.target.value)} />
          </div>
          <div style={grp}>
            <label style={lbl}>Company Domains <span style={{ fontWeight: 400, textTransform: 'none', fontSize: 9.5 }}>(comma separated)</span></label>
            <input style={inp} placeholder="flipkart.com, swiggy.com" value={f.q_organization_domains_list}
              onChange={e => upd('q_organization_domains_list', e.target.value)} />
          </div>
        </div>

        {/* Row 3 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          <div style={grp}>
            <label style={lbl}>Email Status</label>
            <select style={sel} value={f.contact_email_status} onChange={e => upd('contact_email_status', e.target.value)}>
              <option value="">Any</option>
              <option value="verified">Verified</option>
              <option value="unverified">Unverified</option>
              <option value="likely to engage">Likely to engage</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
          <div style={grp}>
            <label style={lbl}>Employee Range</label>
            <select style={sel} value={f.organization_num_employees_ranges} onChange={e => upd('organization_num_employees_ranges', e.target.value)}>
              {EMPLOYEE_RANGES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div style={grp}>
            <label style={lbl}>Results Per Page</label>
            <select style={sel} value={f.per_page} onChange={e => upd('per_page', Number(e.target.value))}>
              <option value={5}>5</option><option value={10}>10</option>
              <option value={25}>25</option><option value={50}>50</option><option value={100}>100</option>
            </select>
          </div>
          <div style={{ ...grp, justifyContent: 'flex-end' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={reset} style={{ flex: 1, padding: '8px 12px', borderRadius: 7, fontSize: 12, cursor: 'pointer', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)', fontFamily: 'Epilogue' }}>Reset</button>
              <button onClick={handleSearch} disabled={loading} style={{ flex: 2, padding: '8px 12px', borderRadius: 7, fontSize: 12, cursor: loading ? 'not-allowed' : 'pointer', border: 'none', background: loading ? 'var(--surface3)' : 'var(--accent)', color: '#fff', fontWeight: 500, fontFamily: 'Epilogue', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, opacity: loading ? 0.6 : 1 }}>
                {loading
                  ? <div style={{ width: 11, height: 11, border: '1.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                  : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                }
                {loading ? 'Searching...' : 'Search & Save'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      {stats && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '12px 22px 0', padding: '10px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}>
          <span style={{ fontSize: 11.5, color: 'var(--text3)' }}>Fetched <strong style={{ color: 'var(--text)' }}>{stats.total_fetched}</strong></span>
          <span style={{ color: 'var(--text3)' }}>·</span>
          <span style={{ fontSize: 11.5, color: 'var(--text3)' }}>Saved <strong style={{ color: 'var(--green)' }}>{stats.newly_saved}</strong> new</span>
          <span style={{ color: 'var(--text3)' }}>·</span>
          <span style={{ fontSize: 11.5, color: 'var(--text3)' }}>Skipped <strong style={{ color: 'var(--text2)' }}>{stats.already_existed}</strong></span>
          {results.length > 0 && (
            <button
              onClick={() => exportToCSV(results, 'people_search')}
              style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 6, fontSize: 11.5, cursor: 'pointer', border: '1px solid rgba(79,142,255,0.3)', background: 'rgba(79,142,255,0.1)', color: 'var(--accent)', fontFamily: 'Epilogue' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export {results.length}
            </button>
          )}
        </div>
      )}

      {/* Results table */}
      {results.length > 0 && (
        <div style={{ padding: '10px 22px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ fontSize: 11.5, color: 'var(--text3)' }}>{results.length} results · Click any row to view details &amp; reveal contact</div>
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--surface2)', borderBottom: '1px solid var(--border)' }}>
                    {['Person', 'Title', 'Company', 'Location', 'Seniority', 'LinkedIn', 'Email', 'Phone'].map(h => (
                      <th key={h} style={{ padding: '9px 13px', textAlign: 'left', fontSize: 10, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.6, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((p, i) => (
                    <tr
                      key={p.apollo_id || i}
                      onClick={() => setSelectedPerson(p)}
                      style={{
                        animation: `rowIn 0.2s ease ${i * 20}ms both`,
                        borderBottom: '1px solid var(--border)',
                        cursor: 'pointer',
                        transition: 'background 0.1s',
                        background: selectedPerson?.apollo_id === p.apollo_id ? 'rgba(79,142,255,0.06)' : 'transparent',
                      }}
                      onMouseEnter={e => { if (selectedPerson?.apollo_id !== p.apollo_id) e.currentTarget.style.background = 'rgba(255,255,255,0.018)' }}
                      onMouseLeave={e => { if (selectedPerson?.apollo_id !== p.apollo_id) e.currentTarget.style.background = 'transparent' }}
                    >
                      <td style={{ padding: '10px 13px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--surface3)', border: '1.5px solid var(--border2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne', fontSize: 10.5, fontWeight: 700, color: 'var(--accent)', flexShrink: 0, overflow: 'hidden' }}>
                            {p.photo
                              ? <img src={p.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} onError={e => e.target.style.display = 'none'} />
                              : getInitials(p.name)
                            }
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, fontSize: 12.5, color: 'var(--text)' }}>{p.name || '—'}</div>
                            {p.headline && <div style={{ fontSize: 10.5, color: 'var(--text3)', marginTop: 1, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.headline}</div>}
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '10px 13px', fontSize: 11.5, color: 'var(--text2)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title || '—'}</td>
                      <td style={{ padding: '10px 13px', fontSize: 12.5, fontWeight: 500 }}>{p.company || '—'}</td>
                      <td style={{ padding: '10px 13px', fontSize: 11, color: 'var(--text2)', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.location || '—'}</td>
                      <td style={{ padding: '10px 13px' }}>
                        {p.seniority
                          ? <span style={{ display: 'inline-flex', padding: '2px 7px', borderRadius: 4, fontSize: 10, fontWeight: 600, textTransform: 'capitalize', background: SEN_BG[p.seniority] || 'var(--surface3)', color: SEN_COLOR[p.seniority] || 'var(--text2)' }}>{p.seniority.replace('_', ' ')}</span>
                          : <span style={{ color: 'var(--text3)' }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 13px' }}>
                        {p.linkedin
                          ? <a href={`https://${p.linkedin.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ color: 'var(--accent)', fontSize: 11, textDecoration: 'none', fontWeight: 500 }}>↗ View</a>
                          : <span style={{ color: 'var(--text3)' }}>—</span>}
                      </td>
                      <td style={{ padding: '10px 13px' }}>
                        {p.email
                          ? <span style={{ color: 'var(--green)', fontSize: 11.5, fontWeight: 500 }}>{p.email}</span>
                          : <span style={{ fontSize: 9, letterSpacing: 2, color: 'var(--text3)' }}>••••••</span>}
                      </td>
                      <td style={{ padding: '10px 13px' }}>
                        {p.phone
                          ? <span style={{ color: 'var(--green)', fontSize: 11.5, fontWeight: 500 }}>{p.phone}</span>
                          : <span style={{ fontSize: 9, letterSpacing: 2, color: 'var(--text3)' }}>••••••</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && stats && results.length === 0 && (
        <div style={{ padding: '60px 22px', textAlign: 'center' }}>
          <div style={{ fontSize: 22, opacity: 0.15, marginBottom: 8 }}>◎</div>
          <div style={{ fontFamily: 'Syne', fontSize: 13.5, fontWeight: 600, color: 'var(--text2)' }}>No results found</div>
          <div style={{ fontSize: 11.5, color: 'var(--text3)', marginTop: 6 }}>Try different keywords or filters</div>
        </div>
      )}

      {/* Person Panel — slides in on row click */}
      {selectedPerson && (
        <PersonPanel
          person={safePerson(selectedPerson)}
          onClose={() => setSelectedPerson(null)}
          toast={toast}
          onRevealDone={(revealedData) => {
            setResults(prev => prev.map(p =>
              p.apollo_id === selectedPerson.apollo_id
                ? { ...p, email: revealedData.email || p.email, phone: revealedData.phone || p.phone, is_revealed: true }
                : p
            ))
          }}
        />
      )}
    </div>
  )
}