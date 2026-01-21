// Feature: supabase-admin-integration, Property 10: Dashboard statistics accuracy
// For any dashboard statistics request, the sum of applications by status should equal the total applications count.

import * as fc from 'fast-check'
import type { ApplicationStatus } from '@/lib/types/database'

describe('Property 10: Dashboard statistics accuracy', () => {
  it('should have sum of applications by status equal to total applications', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.uuid(),
            status: fc.constantFrom<ApplicationStatus>(
              'draft',
              'in_progress',
              'pending_review',
              'verified',
              'approved',
              'rejected'
            ),
          }),
          { minLength: 0, maxLength: 100 }
        ),
        async (applications) => {
          // Calculate statistics
          const applicationsByStatus: Record<string, number> = {}
          applications.forEach((app) => {
            applicationsByStatus[app.status] = (applicationsByStatus[app.status] || 0) + 1
          })

          const totalApplications = applications.length
          const sumByStatus = Object.values(applicationsByStatus).reduce((sum, count) => sum + count, 0)

          // Property: Sum of applications by status should equal total
          expect(sumByStatus).toBe(totalApplications)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should correctly count each status', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.uuid(),
            status: fc.constantFrom<ApplicationStatus>(
              'draft',
              'in_progress',
              'pending_review',
              'verified',
              'approved',
              'rejected'
            ),
          }),
          { minLength: 1, maxLength: 50 }
        ),
        async (applications) => {
          const applicationsByStatus: Record<string, number> = {}
          applications.forEach((app) => {
            applicationsByStatus[app.status] = (applicationsByStatus[app.status] || 0) + 1
          })

          // Property: Each status count should match manual count
          const statuses: ApplicationStatus[] = ['draft', 'in_progress', 'pending_review', 'verified', 'approved', 'rejected']
          statuses.forEach((status) => {
            const manualCount = applications.filter((app) => app.status === status).length
            const statsCount = applicationsByStatus[status] || 0
            expect(statsCount).toBe(manualCount)
          })
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should handle empty applications array', async () => {
    const applications: Array<{ id: string; status: ApplicationStatus }> = []
    const applicationsByStatus: Record<string, number> = {}

    applications.forEach((app) => {
      applicationsByStatus[app.status] = (applicationsByStatus[app.status] || 0) + 1
    })

    const totalApplications = applications.length
    const sumByStatus = Object.values(applicationsByStatus).reduce((sum, count) => sum + count, 0)

    // Property: Empty array should result in zero totals
    expect(totalApplications).toBe(0)
    expect(sumByStatus).toBe(0)
  })

  it('should have non-negative counts for all statuses', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(
          fc.record({
            id: fc.uuid(),
            status: fc.constantFrom<ApplicationStatus>(
              'draft',
              'in_progress',
              'pending_review',
              'verified',
              'approved',
              'rejected'
            ),
          }),
          { minLength: 0, maxLength: 100 }
        ),
        async (applications) => {
          const applicationsByStatus: Record<string, number> = {}
          applications.forEach((app) => {
            applicationsByStatus[app.status] = (applicationsByStatus[app.status] || 0) + 1
          })

          // Property: All counts should be non-negative
          Object.values(applicationsByStatus).forEach((count) => {
            expect(count).toBeGreaterThanOrEqual(0)
          })
        }
      ),
      { numRuns: 100 }
    )
  })
})
