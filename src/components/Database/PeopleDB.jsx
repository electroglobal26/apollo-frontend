import { useState, useEffect, useRef } from 'react'
import { getPeople } from '../../api'
import { exportToCSV, fetchAllForExport } from '../../utils/export'
import Pagination from '../Pagination'
import PersonPanel from '../PersonPanel'

const inp = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:5, padding:'5px 9px', fontSize:11.5, color:'var(--text)', outline:'none', width:120 }
const sel = { ...inp, cursor:'pointer', color:'var(--text2)' }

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

export default function PeopleDB({ toast }) {
  const [people, setPeople] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [selectedPerson, setSelectedPerson] = useState(null)
  const [filters, setFilters] = useState({ search:'', seniority:'', company:'', location:'', is_revealed:'' })
  const timer = useRef(null)

  const load = async (pg=page, lim=limit, f=filters) => {
    setLoading(true)
    try {
      const params = { page:pg, limit:lim }
      if (f.search) params.search = f.search
      if (f.seniority) params.seniority = f.seniority
      if (f.company) params.company = f.company
      if (f.location) params.location = f.location
      if (f.is_revealed !== '') params.is_revealed = f.is_revealed
      const res = await getPeople(params)
      const data = res.data.data
      setPeople(data.people || [])
      setPagination(data.pagination)
    } catch (err) {
      console.error('Failed to load people:', err)
      toast('Failed to load people', 'error')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [page, limit])

  const updateFilter = (key, val) => {
    const f = { ...filters, [key]:val }
    setFilters(f); setPage(1)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => load(1, limit, f), 500)
  }

  const clearAll = () => {
    const f = { search:'', seniority:'', company:'', location:'', is_revealed:'' }
    setFilters(f); setPage(1); load(1, limit, f)
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const clean = {}
      if (filters.search) clean.search = filters.search
      if (filters.seniority) clean.seniority = filters.seniority
      if (filters.company) clean.company = filters.company
      if (filters.location) clean.location = filters.location
      if (filters.is_revealed !== '') clean.is_revealed = filters.is_revealed
      const all = await fetchAllForExport(getPeople, clean)
      if (!all.length) { toast('No data to export', 'error'); return }
      exportToCSV(all.map(({id,...r})=>r), 'people_database')
      toast(`Exported ${all.length} people`, 'success')
    } catch { toast('Export failed', 'error') }
    finally { setExporting(false) }
  }

  // When panel reveal done — reload to reflect updated data
  const handleRevealDone = (_apolloId, _email, _phone) => { load() }

  return (
    <div style={{ animation:'fadeIn 0.2s ease' }}>

      {/* Filters */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius)', margin:'14px 22px 0', padding:'12px 16px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontSize:10, color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:0.5 }}>Filter:</span>
          <input style={{ ...inp, width:150 }} placeholder="name, title, company..." value={filters.search} onChange={e=>updateFilter('search',e.target.value)} />
          <select style={sel} value={filters.seniority} onChange={e=>updateFilter('seniority',e.target.value)}>
            <option value="">All Seniority</option>
            <option value="owner">Owner</option><option value="founder">Founder</option>
            <option value="c_suite">C-Suite</option><option value="partner">Partner</option>
            <option value="vp">VP</option><option value="head">Head</option>
            <option value="director">Director</option><option value="manager">Manager</option>
            <option value="senior">Senior</option><option value="entry">Entry</option>
            <option value="intern">Intern</option>
          </select>
          <input style={inp} placeholder="company..." value={filters.company} onChange={e=>updateFilter('company',e.target.value)} />
          <input style={inp} placeholder="location..." value={filters.location} onChange={e=>updateFilter('location',e.target.value)} />
          <select style={{ ...sel, width:130 }} value={filters.is_revealed} onChange={e=>updateFilter('is_revealed',e.target.value)}>
            <option value="">All Status</option>
            <option value="false">Not Revealed</option>
            <option value="true">Revealed</option>
          </select>
          <button onClick={clearAll} style={{ fontSize:11, color:'var(--red)', background:'none', border:'none', cursor:'pointer', opacity:0.7 }}>Clear</button>
          <div style={{ marginLeft:'auto', display:'flex', gap:8, alignItems:'center' }}>
            <span style={{ fontSize:11, color:'var(--text3)' }}>Rows:</span>
            <select style={{ ...sel, width:60 }} value={limit} onChange={e=>{ setLimit(Number(e.target.value)); setPage(1) }}>
              <option value={10}>10</option><option value={20}>20</option><option value={50}>50</option><option value={100}>100</option>
            </select>
            <button onClick={handleExport} disabled={exporting} style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'5px 11px', borderRadius:6, fontSize:11.5, cursor:exporting?'not-allowed':'pointer', border:'1px solid rgba(79,142,255,0.3)', background:'rgba(79,142,255,0.1)', color:'var(--accent)', fontFamily:'Epilogue', opacity:exporting?0.6:1 }}>
              {exporting ? <div style={{ width:10, height:10, border:'1.5px solid rgba(79,142,255,0.3)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.6s linear infinite' }}/> : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>}
              {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </div>
      </div>

      {/* Meta */}
      <div style={{ padding:'10px 22px 8px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ fontSize:11.5, color:'var(--text3)' }}>
          {pagination ? pagination.total_records > 0 ? `Showing ${pagination.from}–${pagination.to} of ${pagination.total_records} people` : 'No people found — run a search first' : 'Loading...'}
        </div>
        <div style={{ fontSize:11, color:'var(--text3)' }}>Click any row to view details & reveal contact</div>
      </div>

      {/* Table */}
      <div style={{ padding:'0 22px 24px' }}>
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden' }}>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse' }}>
              <thead>
                <tr style={{ background:'var(--surface2)', borderBottom:'1px solid var(--border)' }}>
                  {['Person','Title','Company','Location','Seniority','LinkedIn','Email','Phone'].map(h=>(
                    <th key={h} style={{ padding:'9px 13px', textAlign:'left', fontSize:10, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', letterSpacing:0.6, whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} style={{ padding:60, textAlign:'center' }}>
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
                      <div style={{ width:20, height:20, border:'2px solid var(--border2)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin 0.6s linear infinite' }}/>
                      <div style={{ fontSize:12, color:'var(--text3)' }}>Loading...</div>
                    </div>
                  </td></tr>
                ) : !people.length ? (
                  <tr><td colSpan={8} style={{ padding:60, textAlign:'center' }}>
                    <div style={{ fontSize:22, opacity:0.15, marginBottom:8 }}>◎</div>
                    <div style={{ fontFamily:'Syne', fontSize:13.5, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>No people in database</div>
                    <div style={{ fontSize:11.5, color:'var(--text3)' }}>Go to New Search → People to search and save people</div>
                  </td></tr>
                ) : people.map((p,i) => (
                  <tr
                    key={p.apollo_id}
                    onClick={() => setSelectedPerson(p)}
                    style={{
                      animation:`rowIn 0.2s ease ${i*22}ms both`,
                      cursor:'pointer',
                      transition:'background 0.1s',
                      background: selectedPerson?.apollo_id === p.apollo_id ? 'rgba(79,142,255,0.06)' : 'transparent',
                    }}
                    onMouseEnter={e=>{ if(selectedPerson?.apollo_id!==p.apollo_id) e.currentTarget.style.background='rgba(255,255,255,0.018)' }}
                    onMouseLeave={e=>{ if(selectedPerson?.apollo_id!==p.apollo_id) e.currentTarget.style.background='transparent' }}
                  >
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                        <div style={{ width:30, height:30, borderRadius:'50%', background:'var(--surface3)', border:'1.5px solid var(--border2)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Syne', fontSize:10.5, fontWeight:700, color:'var(--accent)', flexShrink:0, overflow:'hidden' }}>
                          {p.photo ? <img src={p.photo} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} onError={e=>e.target.style.display='none'}/> : getInitials(p.name)}
                        </div>
                        <div>
                          <div style={{ fontSize:12.5, fontWeight:500, color:'var(--text)' }}>{p.name||'—'}</div>
                          {p.headline && <div style={{ fontSize:10.5, color:'var(--text3)', marginTop:1, maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.headline}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)', fontSize:11.5, color:'var(--text2)', maxWidth:140, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.title||'—'}</td>
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)', fontSize:12.5, fontWeight:500 }}>{p.company||'—'}</td>
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)', fontSize:11, color:'var(--text2)', maxWidth:120, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.location||'—'}</td>
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)' }}>
                      {p.seniority ? <span style={{ display:'inline-flex', padding:'2px 7px', borderRadius:4, fontSize:10, fontWeight:600, background:SEN_BG[p.seniority]||'var(--surface3)', color:SEN_COLOR[p.seniority]||'var(--text2)', textTransform:'capitalize' }}>{p.seniority.replace('_',' ')}</span> : <span style={{ color:'var(--text3)' }}>—</span>}
                    </td>
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)' }}>
                      {p.linkedin ? <a href={`https://${p.linkedin.replace(/^https?:\/\//,'')}`} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{ color:'var(--accent)', fontSize:11, textDecoration:'none', fontWeight:500 }}>↗ View</a> : <span style={{ color:'var(--text3)' }}>—</span>}
                    </td>
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)' }}>
                      {p.is_revealed && p.email
                        ? <span style={{ color:'var(--green)', fontSize:11.5, fontWeight:500 }}>{p.email}</span>
                        : p.is_revealed
                          ? <span style={{ color:'var(--text3)', fontSize:11, fontStyle:'italic' }}>Not found</span>
                          : <span style={{ fontSize:9, letterSpacing:2, color:'var(--text3)' }}>••••••</span>}
                    </td>
                    <td style={{ padding:'10px 13px', borderBottom:'1px solid var(--border)' }}>
                      {p.is_revealed && p.phone
                        ? <span style={{ color:'var(--green)', fontSize:11.5, fontWeight:500 }}>{p.phone}</span>
                        : p.is_revealed
                          ? <span style={{ color:'var(--text3)', fontSize:11, fontStyle:'italic' }}>Not found</span>
                          : <span style={{ fontSize:9, letterSpacing:2, color:'var(--text3)' }}>••••••</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={(p)=>{ setPage(p); load(p,limit,filters) }} />
        </div>
      </div>

      {/* Detail Panel */}
      {selectedPerson && (
        <PersonPanel
          person={selectedPerson}
          onClose={()=>setSelectedPerson(null)}
          toast={toast}
          onRevealDone={handleRevealDone}
        />
      )}
    </div>
  )
}