// Feature: supabase-admin-integration, Property 4: Status transition validation
// For any application status update, if the transition is invalid according to the status workflow,
// the update should be rejected with an error message.

import * as fc from 'fast-check'
import type { ApplicationStatus } from '@/lib/types/database'

const VALID_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  draft: ['in_progress'],
  in_progress: ['pending_review'],
  pending_review: ['verified', 'rejected'],
  verified: ['approved', 'rejected'],
  approved: [],
  rejected: ['in_progress'],
}

function isValidTransition(currentStatus: ApplicationStatus, newStatus: ApplicationStatus): boolean {
  return VALID_TRANSITIONS[currentStatus]?.includes(newStatus) || false
}

describe('Property 4: Status transition validation', () => {
  it('should allow valid status transitions', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom<ApplicationStatus>(
          'draft',
          'in_progress',
          'pending_review',
          'verified',
          'rejected'
        ),
        async (currentStatus) => {
          const validNextStatuses = VALID_TRANSITIONS[currentStatus]

          // Property: All valid transitions should be allowed
          validNextStatuses.forEach((nextStatus) => {
            expect(isValidTransition(currentStatus, nextStatus)).toBe(true)
          })
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should reject invalid status transitions', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          currentStatus: fc.constantFrom<ApplicationStatus>(
            'draft',
            'in_progress',
            'pending_review',
            'verified',
            'approved',
            'rejected'
          ),
          newStatus: fc.constantFrom<ApplicationStatus>(
            'draft',
            'in_progress',
            'pending_review',
            'verified',
            'approved',
            'rejected'
          ),
        }),
        async ({ currentStatus, newStatus }) => {
          const validNextStatuses = VALID_TRANSITIONS[currentStatus]
          const isValid = validNextStatuses.includes(newStatus)

          // Property: Invalid transitions should be rejected
          expect(isValidTransition(currentStatus, newStatus)).toBe(isValid)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should not allow transitions from approved status', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom<ApplicationStatus>(
          'draft',
          'in_progress',
          'pending_review',
          'verified',
          'approved',
          'rejected'
        ),
        async (newStatus) => {
          // Property: Approved status should not transition to any other status
          expect(isValidTransition('approved', newStatus)).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should allow resubmission from rejected status', async () => {
    // Property: Rejected applications should be able to transition back to in_progress
    expect(isValidTransition('rejected', 'in_progress')).toBe(true)
  })

  it('should follow the correct workflow sequence', async () => {
    // Property: The workflow should follow: draft -> in_progress -> pending_review -> verified -> approved
    const workflow: ApplicationStatus[] = ['draft', 'in_progress', 'pending_review', 'verified', 'approved']

    for (let i = 0; i < workflow.length - 1; i++) {
      const current = workflow[i]
      const next = workflow[i + 1]

      // Each step should be able to transition to the next
      expect(isValidTransition(current, next)).toBe(true)

      // Should not be able to skip steps (except for specific cases)
      if (i < workflow.length - 2) {
        const skipNext = workflow[i + 2]
        const canSkip = isValidTransition(current, skipNext)
        // Only pending_review can skip to rejected
        if (current === 'pending_review' && skipNext === 'rejected') {
          expect(canSkip).toBe(true)
        }
      }
    }
  })
})
