/**
 * Feature: enhanced-application-user-details
 * Property 2: Search filter matches property or owner name
 * Property 3: Status filter returns only matching applications
 * Property 4: Verification status filter returns only matching applications
 * Validates: Requirements 1.2, 1.3, 1.4
 */

import * as fc from "fast-check"
import type { ApplicationWithDetails } from "@/lib/types/database"

// Mock application data generator
const applicationArbitrary = fc.record({
  id: fc.uuid(),
  user_id: fc.uuid(),
  property_name: fc.string({ minLength: 1, maxLength: 100 }),
  property_type: fc.constantFrom("apartment", "house", "villa", "townhouse", "landed", "kampung_house"),
  description: fc.oneof(fc.string({ maxLength: 500 }), fc.constant(null)),
  status: fc.constantFrom("draft", "in_progress", "pending_review", "verified", "approved", "rejected"),
  verification_status: fc.constantFrom("pending", "verified", "rejected"),
  submitted_at: fc.oneof(fc.constant(new Date("2024-01-01").toISOString()), fc.constant(null)),
  reviewed_at: fc.oneof(fc.constant(new Date("2024-01-01").toISOString()), fc.constant(null)),
  rejection_reason: fc.oneof(fc.string({ maxLength: 200 }), fc.constant(null)),
  verification_remarks: fc.oneof(fc.string({ maxLength: 200 }), fc.constant(null)),
  created_at: fc.constant(new Date("2024-01-01").toISOString()),
  updated_at: fc.constant(new Date("2024-01-01").toISOString()),
  user: fc.record({
    id: fc.uuid(),
    full_name: fc.string({ minLength: 1, maxLength: 100 }),
    email: fc.emailAddress(),
    phone_number: fc.string({ minLength: 10, maxLength: 15 }),
    ic_number: fc.string({ minLength: 12, maxLength: 14 }),
    address: fc.string({ minLength: 10, maxLength: 200 }),
  }),
  property_details: fc.constant(null),
  documents: fc.constant([]),
  media: fc.constant([]),
}) as fc.Arbitrary<ApplicationWithDetails>

// Filter functions to test
const filterBySearch = (applications: ApplicationWithDetails[], searchTerm: string) => {
  if (!searchTerm) return applications
  const lowerSearch = searchTerm.toLowerCase()
  return applications.filter(
    (app) =>
      app.property_name.toLowerCase().includes(lowerSearch) ||
      (app.user && app.user.full_name.toLowerCase().includes(lowerSearch))
  )
}

const filterByStatus = (applications: ApplicationWithDetails[], status: string) => {
  if (!status || status === "all") return applications
  return applications.filter((app) => app.status === status)
}

const filterByVerificationStatus = (applications: ApplicationWithDetails[], verificationStatus: string) => {
  if (!verificationStatus || verificationStatus === "all") return applications
  return applications.filter((app) => app.verification_status === verificationStatus)
}

describe("Application Filtering Properties", () => {
  test("Property 2: Search filter matches property or owner name", () => {
    fc.assert(
      fc.property(fc.array(applicationArbitrary, { maxLength: 20 }), fc.string(), (applications, searchTerm) => {
        const filtered = filterBySearch(applications, searchTerm)

        if (searchTerm) {
          const lowerSearch = searchTerm.toLowerCase()
          filtered.forEach((app) => {
            const matchesProperty = app.property_name.toLowerCase().includes(lowerSearch)
            const matchesOwner = app.user && app.user.full_name.toLowerCase().includes(lowerSearch)
            expect(matchesProperty || matchesOwner).toBe(true)
          })
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("Property 3: Status filter returns only matching applications", () => {
    fc.assert(
      fc.property(
        fc.array(applicationArbitrary, { maxLength: 20 }),
        fc.constantFrom("draft", "in_progress", "pending_review", "verified", "approved", "rejected", "all"),
        (applications, status) => {
          const filtered = filterByStatus(applications, status)

          if (status && status !== "all") {
            filtered.forEach((app) => {
              expect(app.status).toBe(status)
            })
          }

          return true
        }
      ),
      { numRuns: 100 }
    )
  })

  test("Property 4: Verification status filter returns only matching applications", () => {
    fc.assert(
      fc.property(
        fc.array(applicationArbitrary, { maxLength: 20 }),
        fc.constantFrom("pending", "verified", "rejected", "all"),
        (applications, verificationStatus) => {
          const filtered = filterByVerificationStatus(applications, verificationStatus)

          if (verificationStatus && verificationStatus !== "all") {
            filtered.forEach((app) => {
              expect(app.verification_status).toBe(verificationStatus)
            })
          }

          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
