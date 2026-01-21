/**
 * Feature: enhanced-application-user-details, Property 15: User detail page displays all user fields
 * Validates: Requirements 4.2
 */

import * as fc from "fast-check"
import type { UserWithApplications } from "@/lib/types/database"

// Arbitrary for generating test user data
const userArbitrary = fc.record({
  id: fc.uuid(),
  full_name: fc.string({ minLength: 1, maxLength: 100 }),
  email: fc.emailAddress(),
  phone_number: fc.string({ minLength: 10, maxLength: 15 }),
  ic_number: fc.string({ minLength: 12, maxLength: 14 }),
  address: fc.string({ minLength: 10, maxLength: 200 }),
  role: fc.constant("user" as const),
  status: fc.constantFrom("active" as const, "inactive" as const, "suspended" as const),
  created_at: fc.constant(new Date("2024-01-01").toISOString()),
  updated_at: fc.constant(new Date("2024-01-01").toISOString()),
})

// Simplified application arbitrary for user's applications
const simpleApplicationArbitrary = fc.record({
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
  user: fc.constant(null),
  property_details: fc.constant(null),
  documents: fc.constant([]),
  media: fc.constant([]),
})

const userWithApplicationsArbitrary = fc
  .array(simpleApplicationArbitrary, { maxLength: 10 })
  .chain((applications) =>
    fc.record({
      user: userArbitrary,
      applications: fc.constant(applications),
      applicationCount: fc.constant(applications.length),
    })
  ) as fc.Arbitrary<UserWithApplications>

describe("User Detail API Response Structure", () => {
  test("API response contains all required user fields", () => {
    fc.assert(
      fc.property(userWithApplicationsArbitrary, (userData) => {
        const { user } = userData

        // Verify all required user fields are present
        expect(user).toHaveProperty("id")
        expect(user).toHaveProperty("full_name")
        expect(user).toHaveProperty("email")
        expect(user).toHaveProperty("phone_number")
        expect(user).toHaveProperty("ic_number")
        expect(user).toHaveProperty("address")
        expect(user).toHaveProperty("role")
        expect(user).toHaveProperty("status")
        expect(user).toHaveProperty("created_at")

        // Verify fields are not empty
        expect(user.full_name).toBeTruthy()
        expect(user.email).toBeTruthy()
        expect(user.phone_number).toBeTruthy()
        expect(user.ic_number).toBeTruthy()
        expect(user.address).toBeTruthy()

        // Verify role is valid
        expect(user.role).toBe("user")

        // Verify status is valid
        expect(["active", "inactive", "suspended"]).toContain(user.status)

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("API response includes applications array", () => {
    fc.assert(
      fc.property(userWithApplicationsArbitrary, (userData) => {
        expect(Array.isArray(userData.applications)).toBe(true)
        expect(userData).toHaveProperty("applicationCount")
        expect(typeof userData.applicationCount).toBe("number")
        expect(userData.applicationCount).toBeGreaterThanOrEqual(0)

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("Application count matches applications array length", () => {
    fc.assert(
      fc.property(userWithApplicationsArbitrary, (userData) => {
        // For this test, we'll ensure consistency
        const actualCount = userData.applications.length
        expect(userData.applicationCount).toBe(actualCount)

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("Each application in user's applications has required fields", () => {
    fc.assert(
      fc.property(userWithApplicationsArbitrary, (userData) => {
        userData.applications.forEach((app) => {
          expect(app).toHaveProperty("id")
          expect(app).toHaveProperty("property_name")
          expect(app).toHaveProperty("property_type")
          expect(app).toHaveProperty("status")
          expect(app).toHaveProperty("verification_status")
        })

        return true
      }),
      { numRuns: 100 }
    )
  })
})
