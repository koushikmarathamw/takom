/**
 * Feature: enhanced-application-user-details, Property 16: User detail page displays all user applications
 * Feature: enhanced-application-user-details, Property 17: User applications display all required fields
 * Validates: Requirements 4.3, 4.4
 */

import * as fc from "fast-check"
import { render } from "@testing-library/react"
import UserApplicationsList from "@/components/users/user-applications-list"
import type { ApplicationWithDetails } from "@/lib/types/database"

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
}) as fc.Arbitrary<ApplicationWithDetails>

const applicationsArrayArbitrary = fc.array(simpleApplicationArbitrary, { minLength: 0, maxLength: 10 })

describe("User Applications List Rendering", () => {
  test("Property 16: application count matches array length", () => {
    fc.assert(
      fc.property(applicationsArrayArbitrary, fc.uuid(), (applications, userId) => {
        const { container } = render(<UserApplicationsList applications={applications} userId={userId} />)

        const countText = `${applications.length} ${applications.length === 1 ? "Application" : "Applications"}`
        expect(container.textContent).toContain(countText)

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("Property 17: all applications display required fields", () => {
    fc.assert(
      fc.property(applicationsArrayArbitrary, fc.uuid(), (applications, userId) => {
        const { container } = render(<UserApplicationsList applications={applications} userId={userId} />)

        if (applications.length > 0) {
          applications.forEach((app) => {
            expect(container.textContent).toContain(app.property_name)
            expect(container.textContent).toContain(app.property_type.replace(/_/g, " "))
            expect(container.textContent).toContain(app.status.replace(/_/g, " ").toUpperCase())
            expect(container.textContent).toContain(app.verification_status.toUpperCase())
          })
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("empty applications array shows appropriate message", () => {
    const { container } = render(<UserApplicationsList applications={[]} userId="test-user-id" />)

    expect(container.textContent).toContain("No applications submitted")
  })
})
