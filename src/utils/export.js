// Convert array of objects to CSV string
function toCSV(data) {
  if (!data.length) return ''

  // Get all keys from first object as headers
  const headers = Object.keys(data[0])

  const rows = data.map(row =>
    headers.map(h => {
      const val = row[h]
      // Handle arrays, objects, nulls
      if (val === null || val === undefined) return ''
      if (Array.isArray(val)) return `"${val.join(', ')}"`
      if (typeof val === 'object') return `"${JSON.stringify(val)}"`
      // Escape quotes and wrap in quotes if contains comma or newline
      const str = String(val)
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`
      }
      return str
    }).join(',')
  )

  return [headers.join(','), ...rows].join('\n')
}

// Download CSV file
export function exportToCSV(data, filename = 'export') {
  const csv = toCSV(data)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Fetch ALL records for export (not just current page)
// Calls the same endpoint with high limit
export async function fetchAllForExport(fetchFn, filters = {}) {
  const res = await fetchFn({ ...filters, page: 1, limit: 1 })
  const total = res.data.data.pagination.total_records

  if (total === 0) return []

  // Fetch all records in one request (max 100 per page Apollo limit)
  // For large datasets we do multiple requests
  const pages = Math.ceil(total / 100)
  const allData = []

  for (let p = 1; p <= pages; p++) {
    const r = await fetchFn({ ...filters, page: p, limit: 100 })
    const d = r.data.data
    const records = d.people || d.companies || d.organizations || []
    allData.push(...records)
  }

  return allData
}