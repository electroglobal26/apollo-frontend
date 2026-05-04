import { useState } from 'react'
import { exportToCSV, fetchAllForExport } from '../utils/export'

export default function ExportButton({ fetchFn, filters, filename, color = 'var(--accent)' }) {
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)
    try {
      // Fetch ALL records matching current filters (not just current page)
      const allData = await fetchAllForExport(fetchFn, filters)
      if (!allData.length) {
        alert('No data to export')
        return
      }
      // Remove internal fields user does not need
      const cleaned = allData.map(({ id, ...rest }) => rest)
      exportToCSV(cleaned, filename)
    } catch (err) {
      alert('Export failed: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={loading}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '7px 13px', borderRadius: 7, fontSize: 12,
        cursor: loading ? 'not-allowed' : 'pointer',
        border: `1px solid ${color}40`,
        background: `${color}12`, color: color,
        fontFamily: 'Epilogue', fontWeight: 500,
        transition: 'all 0.15s', opacity: loading ? 0.6 : 1
      }}
    >
      {loading ? (
        <div style={{ width: 11, height: 11, border: `1.5px solid ${color}40`, borderTopColor: color, borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
      ) : (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      )}
      {loading ? 'Exporting...' : 'Export CSV'}
    </button>
  )
}