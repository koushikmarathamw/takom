// CSV utility functions

export function convertToCSV(data: Record<string, unknown>[], headers: string[]): string {
  if (!data || data.length === 0) return headers.join(',')

  const rows = data.map((row) => {
    return headers.map((header) => {
      const value = row[header]
      // Handle null/undefined
      if (value === null || value === undefined) return ''
      // Handle arrays and objects
      if (typeof value === 'object') return `"${JSON.stringify(value).replace(/"/g, '""')}"`
      // Handle strings with commas or quotes
      const stringValue = String(value)
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`
      }
      return stringValue
    })
  })

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')
}

export function escapeCSVValue(value: unknown): string {
  if (value === null || value === undefined) return ''
  const stringValue = String(value)
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}
