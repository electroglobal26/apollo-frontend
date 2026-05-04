import { useState } from 'react'
import { enrichOrganization } from '../../api'
import { exportToCSV } from '../../utils/export'

const inp = { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 6, padding: '7px 11px', fontSize: 12.5, color: 'var(--text)', outline: 'none', width: '100%' }
const lbl = { fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 3, display: 'block' }

export default function OrganizationsSearch({ toast }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [domain, setDomain] = useState('')
  const [name, setName] = useState('')

  const handleEnrich = async () => {
    if (!domain && !name) {
      toast('Enter a domain or company name', 'error')
      return
    }
    setLoading(true)
    try {
      const body = {}
      if (domain) body.domain = domain
      if (name) body.name = name
      const res = await enrichOrganization(body)
      const d = res.data.data
      setResult(d)
      toast(d.already_existed ? `${d.organization?.name} already in DB` : `Saved: ${d.organization?.name}`, 'success')
    } catch (err) {
      toast(err.response?.data?.message || 'Enrich failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  const org = result?.organization

  return (
    <div style={{ animation: 'fadeIn 0.2s ease' }}>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', margin: '14px 22px 0', padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700 }}>Organization Enrichment</div>
          <div style={{ fontSize: 10, color: 'var(--text3)', background: 'var(--surface2)', padding: '2px 8px', borderRadius: 20 }}>1 credit per result</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'flex-end' }}>
          <div><label style={lbl}>Company Domain</label><input style={inp} placeholder="flipkart.com" value={domain} onChange={e => setDomain(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleEnrich()} /></div>
          <div><label style={lbl}>OR Company Name</label><input style={inp} placeholder="Flipkart" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleEnrich()} /></div>
          <button onClick={handleEnrich} disabled={loading} style={{ padding: '8px 16px', borderRadius: 7, fontSize: 12.5, cursor: loading ? 'not-allowed' : 'pointer', border: 'none', background: loading ? 'var(--surface3)' : 'var(--purple)', color: '#fff', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6, opacity: loading ? 0.6 : 1, whiteSpace: 'nowrap' }}>
            {loading ? <div style={{ width: 12, height: 12, border: '1.5px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} /> : '🔍'}
            {loading ? 'Enriching...' : 'Enrich & Save'}
          </button>
        </div>
      </div>

      {org && (
        <div style={{ padding: '12px 22px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>
              {result.already_existed ? <span style={{ color: 'var(--amber)' }}>Already in database</span> : <span style={{ color: 'var(--green)' }}>✓ Saved to database</span>}
            </div>
            <button onClick={() => exportToCSV([org], `org_${org.name}`)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 11px', borderRadius: 6, fontSize: 11.5, cursor: 'pointer', border: '1px solid rgba(167,139,250,0.3)', background: 'var(--purple-soft)', color: 'var(--purple)', fontFamily: 'Epilogue' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Export
            </button>
          </div>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 20 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
              {[
                ['Name', org.name], ['Website', org.website], ['Industry', org.industry],
                ['Employees', org.employee_count?.toLocaleString()], ['Revenue', org.annual_revenue], ['Founded', org.founded_year],
                ['Location', org.location], ['Total Funding', org.total_funding], ['Funding Stage', org.latest_funding_stage],
                ['Phone', org.phone], ['LinkedIn', org.linkedin], ['Twitter', org.twitter],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: 12.5, color: value ? 'var(--text)' : 'var(--text3)' }}>
                    {value ? (
                      label === 'LinkedIn' || label === 'Twitter' || label === 'Website'
                        ? <a href={`https://${value.replace(/^https?:\/\//,'')}`} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', textDecoration: 'none' }}>↗ {value}</a>
                        : value
                    ) : '—'}
                  </div>
                </div>
              ))}
            </div>
            {org.description && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 5 }}>Description</div>
                <div style={{ fontSize: 12.5, color: 'var(--text2)', lineHeight: 1.6 }}>{org.description}</div>
              </div>
            )}
            {org.technologies?.length > 0 && (
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: 10, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Technologies</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {org.technologies.map(t => (
                    <span key={t} style={{ padding: '3px 8px', borderRadius: 4, fontSize: 11, background: 'var(--green-soft)', color: 'var(--green)', fontWeight: 500 }}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}