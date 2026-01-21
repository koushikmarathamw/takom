// Feature: supabase-admin-integration, Property 6: CSV export completeness
// For any CSV export request with filters, all applications matching the filters should be included
// in the CSV output with all specified columns present.

import * as fc from 'fast-check'
import { convertToCSV } from '@/lib/utils/csv'

describe('Property 6: CSV export completeness', () => {
  it('should include all records matching filters', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          records: fc.array(
            fc.record({
              id: fc.uuid(),
              status: fc.constantFrom('draft', 'approved', 'rejected'),
              name: fc.string({ minLength: 3, maxLength: 20 }),
            }),
            { minLength: 5, maxLength: 20 }
          ),
          filterStatus: fc.constantFrom('draft', 'approved', 'rejected'),
        }),
        async ({ records, filterStatus }) => {
          // Apply filter
          const filteredRecords = records.filter((r) => r.status === filterStatus)

          // Convert to CSV
          const headers = ['id', 'status', 'name']
          const csv = convertToCSV(filteredRecords, headers)

          // Property: CSV should have header row + data rows
          const lines = csv.split('\n')
          expect(lines.length).toBe(filteredRecords.length + 1) // +1 for header

          // Property: All filtered records should be in CSV
          filteredRecords.forEach((record) => {
            const recordInCSV = lines.some((line) => line.includes(record.id))
            expect(recordInCSV).toBe(true)
          })
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should include all specified columns', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          records: fc.array(
            fc.record({
              id: fc.uuid(),
              name: fc.string({ minLength: 3, maxLength: 20 }),
              email: fc.emailAddress(),
              status: fc.constantFrom('active', 'inactive'),
            }),
            { minLength: 1, maxLength: 10 }
          ),
          headers: fc.constant(['id', 'name', 'email', 'status']),
        }),
        async ({ records, headers }) => {
          const csv = convertToCSV(records, headers)
          const lines = csv.split('\n')

          // Property: First line should be headers
          const headerLine = lines[0]
          headers.forEach((header) => {
            expect(headerLine).toContain(header)
          })

          // Property: Each data row should have same number of columns as headers
          // Note: We need to account for quoted fields that may contain commas
          for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim()) {
              // Count columns by matching quoted and unquoted fields
              const columnCount = (lines[i].match(/("([^"]|"")*"|[^,]+)/g) || []).length
              expect(columnCount).toBe(headers.length)
            }
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should handle empty result set', async () => {
    const records: Array<Record<string, unknown>> = []
    const headers = ['id', 'name', 'status']

    const csv = convertToCSV(records, headers)
    const lines = csv.split('\n')

    // Property: Empty records should produce only header row
    expect(lines.length).toBe(1)
    expect(lines[0]).toBe(headers.join(','))
  })

  it('should properly escape CSV special characters', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.uuid(),
            description: fc.string({ minLength: 5, maxLength: 50 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        async (records) => {
          // Add records with special characters (excluding newlines which complicate line counting)
          const specialRecords = [
            { id: '1', description: 'Contains, comma' },
            { id: '2', description: 'Contains "quotes"' },
            { id: '3', description: 'Contains tab\there' },
            ...records,
          ]

          const headers = ['id', 'description']
          const csv = convertToCSV(specialRecords, headers)
          const lines = csv.split('\n').filter(line => line.trim())

          // Property: CSV should have at least header + data rows
          expect(lines.length).toBeGreaterThanOrEqual(1)

          // Property: Special characters should be properly escaped
          const commaLine = lines.find((line) => line.includes('Contains, comma'))
          expect(commaLine).toContain('"Contains, comma"')

          const quoteLine = lines.find((line) => line.includes('Contains ""quotes""'))
          expect(quoteLine).toBeDefined()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should maintain data integrity', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.uuid(),
            count: fc.integer({ min: 0, max: 1000 }),
            value: fc.float({ min: 0, max: 10000 }),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        async (records) => {
          const headers = ['id', 'count', 'value']
          const csv = convertToCSV(records, headers)
          const lines = csv.split('\n')

          // Property: All record IDs should be present in CSV
          records.forEach((record) => {
            const found = lines.some((line) => line.includes(record.id))
            expect(found).toBe(true)
          })

          // Property: Number of data rows should match number of records
          expect(lines.length - 1).toBe(records.length)
        }
      ),
      { numRuns: 100 }
    )
  })
})
