import { useState, useEffect } from 'react'
import axios from 'axios'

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

function CopyButton({ value, toast }) {
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(value); toast('Copied!', 'success') }}
      style={{
        fontSize: 10, color: 'var(--accent)',
        background: 'rgba(79,142,255,0.1)',
        border: 'none', cursor: 'pointer',
        padding: '2px 8px', borderRadius: 4,
        fontFamily: 'Epilogue', fontWeight: 500,
        flexShrink: 0,
      }}
    >Copy</button>
  )
}

function ContactRow({ icon, label, color, revealed, value, revealing, onReveal, credits, available, toast }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      padding: '14px',
      borderRadius: 8,
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      minHeight: 72,
    }}>
      {/* Icon box */}
      <div style={{
        width: 34, height: 34, borderRadius: 8,
        flexShrink: 0, marginTop: 2,
        background: revealed && value ? 'rgba(45,206,137,0.1)' : `${color}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {icon}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Label */}
        <div style={{
          fontSize: 9.5, color: 'var(--text3)',
          textTransform: 'uppercase', letterSpacing: 0.6,
          fontWeight: 600, marginBottom: 7,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {label}
          {available && !revealed && (
            <span style={{ color: 'var(--green)', fontSize: 9, fontWeight: 600 }}>● Available</span>
          )}
        </div>

        {/* Value or Reveal button */}
        {revealed ? (
          value ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{
                color: 'var(--green)', fontSize: 13,
                fontWeight: 500, wordBreak: 'break-all',
                lineHeight: 1.4,
              }}>{value}</span>
              <CopyButton value={value} toast={toast} />
            </div>
          ) : (
            <span style={{ color: 'var(--text3)', fontSize: 12, fontStyle: 'italic' }}>
              Not found in Apollo
            </span>
          )
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', rowGap: 6 }}>
            <span style={{ fontSize: 9, letterSpacing: 3, color: 'var(--text3)' }}>•••••••••••</span>
            <button
              onClick={onReveal}
              disabled={revealing}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '5px 12px', borderRadius: 6,
                fontSize: 11.5, fontFamily: 'Epilogue', fontWeight: 500,
                cursor: revealing ? 'not-allowed' : 'pointer',
                border: `1px solid ${color}40`,
                background: revealing ? 'var(--surface3)' : `${color}15`,
                color: revealing ? 'var(--text3)' : color,
                transition: 'all 0.15s',
                opacity: revealing ? 0.7 : 1,
                flexShrink: 0,
              }}
            >
              {revealing ? (
                <div style={{
                  width: 10, height: 10,
                  border: `1.5px solid ${color}40`,
                  borderTopColor: color,
                  borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite',
                }} />
              ) : (
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              )}
              {revealing ? 'Revealing...' : `Reveal ${label}`}
            </button>
            <span style={{ fontSize: 10, color: 'var(--text3)', flexShrink: 0 }}>{credits}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PersonPanel({ person, onClose, toast, onRevealDone }) {
  const [enriching, setEnriching] = useState(false)
  const [fullProfile, setFullProfile] = useState(null)

  const [emailRevealing, setEmailRevealing] = useState(false)
  const [emailRevealed, setEmailRevealed] = useState(!!(person && person.email))
  const [email, setEmail] = useState((person && person.email) || null)

  const [phoneRevealing, setPhoneRevealing] = useState(false)
  const [phoneRevealed, setPhoneRevealed] = useState(!!(person && person.phone))
  const [phone, setPhone] = useState((person && person.phone) || null)

  useEffect(() => {
    if (!person || !person.apollo_id) return
    const enrich = async () => {
      if (person.linkedin && person.location && person.headline) return
      setEnriching(true)
      try {
        const res = await axios.post('/api/v1/people/match', {
          first_name: person.first_name || '',
          last_name: person.last_name || '',
          organization_name: person.company || '',
          id: person.apollo_id,
        })
        const d = res.data.data
        if (d && d.matched && d.person) setFullProfile(d.person)
      } catch (err) {
        console.log('[Panel] Enrich skipped:', err.message)
      } finally { setEnriching(false) }
    }
    enrich()
  }, [person && person.apollo_id])

  if (!person) return null

  const handleRevealEmail = async () => {
    setEmailRevealing(true)
    try {
      const res = await axios.post('/api/v1/people/reveal', {
        apollo_id: person.apollo_id,
        reveal_type: 'email',
      })
      const d = res.data.data
      setEmailRevealed(true)
      setEmail(d.email || null)
      toast(d.email ? `Email: ${d.email}` : `Email not found for ${d.name}`, d.email ? 'success' : 'info')
      if (onRevealDone) onRevealDone({ ...d, phone })
    } catch (err) {
      toast(err?.response?.data?.message || 'Email reveal failed', 'error')
    } finally { setEmailRevealing(false) }
  }

  const handleRevealPhone = async () => {
    setPhoneRevealing(true)
    try {
      const res = await axios.post('/api/v1/people/reveal', {
        apollo_id: person.apollo_id,
        reveal_type: 'phone',
      })
      const d = res.data.data
      setPhoneRevealed(true)
      setPhone(d.phone || null)
      toast(d.phone ? `Phone: ${d.phone}` : `Phone not found for ${d.name}`, d.phone ? 'success' : 'info')
      if (onRevealDone) onRevealDone({ ...d, email })
    } catch (err) {
      toast(err?.response?.data?.message || 'Phone reveal failed', 'error')
    } finally { setPhoneRevealing(false) }
  }

  const display = {
    name: (fullProfile && fullProfile.name) || person.name || '',
    title: (fullProfile && fullProfile.title) || person.title || '',
    company: (fullProfile && (fullProfile.organization_name || fullProfile.company)) || person.company || '',
    location: (fullProfile && (
      fullProfile.location ||
      [fullProfile.city, fullProfile.state, fullProfile.country].filter(Boolean).join(', ')
    )) || person.location || '',
    headline: (fullProfile && fullProfile.headline) || person.headline || '',
    linkedin: (fullProfile && (fullProfile.linkedin_url || fullProfile.linkedin)) || person.linkedin || '',
    seniority: person.seniority || '',
    departments: person.departments || [],
    apollo_id: person.apollo_id || '',
    photo: (fullProfile && (fullProfile.photo_url || fullProfile.photo)) || person.photo || null,
    has_email: person.has_email || false,
    has_phone: person.has_phone || false,
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.55)',
          zIndex: 300,
          animation: 'fadeIn 0.15s ease',
        }}
      />

      {/* Panel */}
      <div style={{
        position: 'fixed',
        right: 0, top: 0, bottom: 0,
        width: 440,
        background: 'var(--surface)',
        borderLeft: '1px solid var(--border)',
        zIndex: 301,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        overflowX: 'hidden',
        animation: 'slidePanel 0.2s ease',
      }}>

        {/* ── Header ─────────────────────────────── */}
        <div style={{
          padding: '20px 20px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'flex-start', gap: 14,
          flexShrink: 0,
          position: 'sticky', top: 0,
          background: 'var(--surface)', zIndex: 10,
        }}>
          <div style={{
            width: 50, height: 50, borderRadius: '50%',
            background: 'var(--surface3)', border: '2px solid var(--border2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Syne', fontSize: 17, fontWeight: 700,
            color: 'var(--accent)', flexShrink: 0, overflow: 'hidden',
          }}>
            {display.photo
              ? <img src={display.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} onError={e => e.target.style.display = 'none'} />
              : getInitials(display.name)
            }
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
              {display.name || 'Unknown'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>{display.title || '—'}</div>
            {display.company && (
              <div style={{ fontSize: 11.5, color: 'var(--text3)', marginTop: 2 }}>@ {display.company}</div>
            )}
            {enriching && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5 }}>
                <div style={{ width: 8, height: 8, border: '1.5px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                <span style={{ fontSize: 10, color: 'var(--text3)' }}>Loading full profile...</span>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, borderRadius: 6,
              border: '1px solid var(--border2)',
              background: 'transparent', color: 'var(--text2)',
              cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: 13, flexShrink: 0,
            }}
          >✕</button>
        </div>

        {/* ── Seniority + Departments ─────────────── */}
        {(display.seniority || display.departments.length > 0) && (
          <div style={{
            padding: '12px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex', gap: 6, flexWrap: 'wrap',
            flexShrink: 0,
          }}>
            {display.seniority && (
              <span style={{
                display: 'inline-flex', padding: '3px 10px', borderRadius: 20,
                fontSize: 11, fontWeight: 600, textTransform: 'capitalize',
                background: SEN_BG[display.seniority] || 'var(--surface3)',
                color: SEN_COLOR[display.seniority] || 'var(--text2)',
              }}>
                {display.seniority.replace('_', ' ')}
              </span>
            )}
            {display.departments.map(d => (
              <span key={d} style={{
                display: 'inline-flex', padding: '3px 10px', borderRadius: 20,
                fontSize: 11, fontWeight: 500, textTransform: 'capitalize',
                background: 'var(--surface2)', color: 'var(--text2)',
                border: '1px solid var(--border)',
              }}>{d}</span>
            ))}
          </div>
        )}

        {/* ── Location + LinkedIn ─────────────────── */}
        {(display.location || display.linkedin) && (
          <div style={{
            padding: '10px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex', gap: 16, flexWrap: 'wrap',
            flexShrink: 0,
          }}>
            {display.location && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span style={{ fontSize: 11.5, color: 'var(--text2)' }}>{display.location}</span>
              </div>
            )}
            {display.linkedin && (
              <a
                href={`https://${display.linkedin.replace(/^https?:\/\//, '')}`}
                target="_blank" rel="noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accent)', textDecoration: 'none', fontSize: 11.5 }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
                LinkedIn Profile
              </a>
            )}
          </div>
        )}

        {/* ── Contact Details ─────────────────────── */}
        <div style={{
          margin: '16px 20px',
          background: 'var(--surface2)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          overflow: 'hidden',
          flexShrink: 0,
        }}>
          <div style={{ padding: '11px 14px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'Syne', fontSize: 12, fontWeight: 600 }}>Contact Details</div>
          </div>
          <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ContactRow
              label="Email"
              color="var(--accent)"
              available={display.has_email}
              revealed={emailRevealed}
              value={email}
              revealing={emailRevealing}
              onReveal={handleRevealEmail}
              credits="1 credit"
              toast={toast}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={emailRevealed && email ? 'var(--green)' : 'var(--accent)'} strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              }
            />
            <ContactRow
              label="Phone"
              color="var(--purple)"
              available={display.has_phone}
              revealed={phoneRevealed}
              value={phone}
              revealing={phoneRevealing}
              onReveal={handleRevealPhone}
              credits="8 credits"
              toast={toast}
              icon={
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={phoneRevealed && phone ? 'var(--green)' : 'var(--purple)'} strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.82a16 16 0 0 0 6.21 6.21l.9-.9a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              }
            />
          </div>
        </div>

        {/* ── Profile Fields ──────────────────────── */}
        <div style={{ padding: '0 20px 80px', flexShrink: 0 }}>
          <div style={{
            fontFamily: 'Syne', fontSize: 11, fontWeight: 600,
            color: 'var(--text3)', textTransform: 'uppercase',
            letterSpacing: 0.7, marginBottom: 14,
          }}>Profile</div>

          {[
            { label: 'Full Name', value: display.name },
            { label: 'Job Title', value: display.title },
            { label: 'Company', value: display.company },
            { label: 'Location', value: display.location },
            { label: 'Headline', value: display.headline },
          ].map(({ label, value }) => (
            <div key={label} style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9.5, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.7, fontWeight: 600, marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 12.5, color: value ? 'var(--text)' : 'var(--text3)', fontStyle: value ? 'normal' : 'italic', lineHeight: 1.5 }}>{value || '—'}</div>
            </div>
          ))}

          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 9.5, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.7, fontWeight: 600, marginBottom: 3 }}>LinkedIn</div>
            {display.linkedin
              ? <a
                  href={`https://${display.linkedin.replace(/^https?:\/\//, '')}`}
                  target="_blank" rel="noreferrer"
                  style={{ fontSize: 12.5, color: 'var(--accent)', textDecoration: 'none', wordBreak: 'break-all', lineHeight: 1.5 }}
                >
                  ↗ {display.linkedin.replace(/^https?:\/\//, '')}
                </a>
              : <div style={{ fontSize: 12.5, color: 'var(--text3)', fontStyle: 'italic' }}>—</div>
            }
          </div>

          {display.departments.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9.5, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.7, fontWeight: 600, marginBottom: 5 }}>Departments</div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {display.departments.map(d => (
                  <span key={d} style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: 'var(--surface2)', color: 'var(--text2)', border: '1px solid var(--border)', textTransform: 'capitalize' }}>{d}</span>
                ))}
              </div>
            </div>
          )}

          <div>
            <div style={{ fontSize: 9.5, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 0.7, fontWeight: 600, marginBottom: 3 }}>Apollo ID</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'monospace', wordBreak: 'break-all' }}>{display.apollo_id}</div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slidePanel {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </>
  )
}