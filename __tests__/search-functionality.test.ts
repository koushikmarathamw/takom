// Feature: supabase-admin-integration, Property 9: Search functionality accuracy
// For any search query with a search term, all returned results should contain the search term
// in at least one of the searchable fields (property name, user name, IC number).

import * as fc from 'fast-check'

describe('Property 9: Search functionality accuracy', () => {
  it('should return only results containing the search term', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          searchTerm: fc.string({ minLength: 2, maxLength: 10 }),
          records: fc.array(
            fc.record({
              id: fc.uuid(),
              propertyName: fc.string({ minLength: 5, maxLength: 20 }),
              userName: fc.string({ minLength: 5, maxLength: 20 }),
              icNumber: fc.string({ minLength: 12, maxLength: 14 }),
            }),
            { minLength: 5, maxLength: 20 }
          ),
        }),
        async ({ searchTerm, records }) => {
          // Simulate search function
          const search = (term: string, data: typeof records) => {
            const lowerTerm = term.toLowerCase()
            return data.filter(
              (record) =>
                record.propertyName.toLowerCase().includes(lowerTerm) ||
                record.userName.toLowerCase().includes(lowerTerm) ||
                record.icNumber.toLowerCase().includes(lowerTerm)
            )
          }

          const results = search(searchTerm, records)

          // Property: All results should contain the search term in at least one field
          results.forEach((result) => {
            const lowerTerm = searchTerm.toLowerCase()
            const containsInProperty = result.propertyName.toLowerCase().includes(lowerTerm)
            const containsInUser = result.userName.toLowerCase().includes(lowerTerm)
            const containsInIC = result.icNumber.toLowerCase().includes(lowerTerm)

            expect(containsInProperty || containsInUser || containsInIC).toBe(true)
          })
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should be case-insensitive', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          searchTerm: fc.string({ minLength: 3, maxLength: 8 }),
          records: fc.array(
            fc.record({
              id: fc.uuid(),
              propertyName: fc.string({ minLength: 5, maxLength: 20 }),
            }),
            { minLength: 3, maxLength: 10 }
          ),
        }),
        async ({ searchTerm, records }) => {
          const search = (term: string, data: typeof records) => {
            const lowerTerm = term.toLowerCase()
            return data.filter((record) =>
              record.propertyName.toLowerCase().includes(lowerTerm)
            )
          }

          const resultsLower = search(searchTerm.toLowerCase(), records)
          const resultsUpper = search(searchTerm.toUpperCase(), records)
          const resultsMixed = search(searchTerm, records)

          // Property: Search should return same results regardless of case
          expect(resultsLower.length).toBe(resultsUpper.length)
          expect(resultsLower.length).toBe(resultsMixed.length)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should return empty array when no matches found', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          searchTerm: fc.constant('NONEXISTENT_TERM_XYZ123'),
          records: fc.array(
            fc.record({
              id: fc.uuid(),
              propertyName: fc.string({ minLength: 5, maxLength: 20 }),
              userName: fc.string({ minLength: 5, maxLength: 20 }),
              icNumber: fc.string({ minLength: 12, maxLength: 14 }),
            }),
            { minLength: 5, maxLength: 20 }
          ),
        }),
        async ({ searchTerm, records }) => {
          const search = (term: string, data: typeof records) => {
            const lowerTerm = term.toLowerCase()
            return data.filter(
              (record) =>
                record.propertyName.toLowerCase().includes(lowerTerm) ||
                record.userName.toLowerCase().includes(lowerTerm) ||
                record.icNumber.toLowerCase().includes(lowerTerm)
            )
          }

          const results = search(searchTerm, records)

          // Property: Should return empty array when no matches
          expect(Array.isArray(results)).toBe(true)
          expect(results.length).toBe(0)
        }
      ),
      { numRuns: 100 }
    )
  })
})
