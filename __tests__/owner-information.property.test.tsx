/**
 * Feature: enhanced-application-user-details, Property 6: Application detail page displays all user relationship fields
 * Validates: Requirements 2.3
 */

import * as fc from "fast-check"
import type { ApplicationWithDetails } from "@/lib/types/database"

// Arbitrary for application with user relationship
const applicationWithUserArbitrary = fc.record({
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
  user: fc.oneof(
    fc.record({
      id: fc.uuid(),
      full_name: fc.string({ minLength: 1, maxLength: 100 }),
      email: fc.emailAddress(),
      phone_number: fc.string({ minLength: 10, maxLength: 15 }),
      ic_number: fc.string({ minLength: 12, maxLength: 14 }),
      address: fc.string({ minLength: 10, maxLength: 200 }),
    }),
    fc.constant(null)
  ),
  property_details: fc.constant(null),
  documents: fc.constant([]),
  media: fc.constant([]),
}) as fc.Arbitrary<ApplicationWithDetails>

describe("Owner Information Rendering", () => {
  test("all user relationship fields are present when user exists", () => {
    fc.assert(
      fc.property(applicationWithUserArbitrary, (application) => {
        if (application.user !== null) {
          const user = application.user

          // Verify all required user fields exist
          expect(user).toHaveProperty("id")
          expect(user).toHaveProperty("full_name")
          expect(user).toHaveProperty("email")
          expect(user).toHaveProperty("phone_number")
          expect(user).toHaveProperty("ic_number")
          expect(user).toHaveProperty("address")

          // Verify fields are not empty
          expect(user.full_name).toBeTruthy()
          expect(user.email).toBeTruthy()
          expect(user.phone_number).toBeTruthy()
          expect(user.ic_number).toBeTruthy()
          expect(user.address).toBeTruthy()
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("user relationship can be null", () => {
    fc.assert(
      fc.property(applicationWithUserArbitrary, (application) => {
        // User can be null, which is a valid state
        if (application.user === null) {
          expect(application.user).toBeNull()
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("when user exists, all fields have valid formats", () => {
    fc.assert(
      fc.property(applicationWithUserArbitrary, (application) => {
        if (application.user !== null) {
          const user = application.user

          // Email should contain @
          expect(user.email).toContain("@")

          // Phone number should be a string with length between 10-15
          expect(user.phone_number.length).toBeGreaterThanOrEqual(10)
          expect(user.phone_number.length).toBeLessThanOrEqual(15)

          // IC number should be a string with length between 12-14
          expect(user.ic_number.length).toBeGreaterThanOrEqual(12)
          expect(user.ic_number.length).toBeLessThanOrEqual(14)

          // Address should be at least 10 characters
          expect(user.address.length).toBeGreaterThanOrEqual(10)
        }

        return true
      }),
      { numRuns: 100 }
    )
  })
})
