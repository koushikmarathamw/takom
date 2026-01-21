/**
 * Feature: enhanced-application-user-details, Property 11: Rejection reason and verification remarks are displayed when present
 * Validates: Requirements 2.9
 */

import * as fc from "fast-check"
import { render, screen } from "@testing-library/react"
import ApplicationDetailCard from "@/components/applications/application-detail-card"
import type { ApplicationWithDetails } from "@/lib/types/database"

// Arbitrary for generating application with optional rejection/remarks
const applicationWithOptionalFieldsArbitrary = fc.record({
  id: fc.uuid(),
  user_id: fc.uuid(),
  property_name: fc.string({ minLength: 1, maxLength: 100 }),
  property_type: fc.constantFrom("apartment", "house", "villa", "townhouse", "landed", "kampung_house"),
  description: fc.oneof(fc.string({ maxLength: 500 }), fc.constant(null)),
  status: fc.constantFrom("draft", "in_progress", "pending_review", "verified", "approved", "rejected"),
  verification_status: fc.constantFrom("pending", "verified", "rejected"),
  submitted_at: fc.oneof(fc.constant(new Date("2024-01-01").toISOString()), fc.constant(null)),
  reviewed_at: fc.oneof(fc.constant(new Date("2024-01-01").toISOString()), fc.constant(null)),
  rejection_reason: fc.oneof(fc.string({ minLength: 10, maxLength: 200 }), fc.constant(null)),
  verification_remarks: fc.oneof(fc.string({ minLength: 10, maxLength: 200 }), fc.constant(null)),
  created_at: fc.constant(new Date("2024-01-01").toISOString()),
  updated_at: fc.constant(new Date("2024-01-01").toISOString()),
  user: fc.constant(null),
  property_details: fc.constant(null),
  documents: fc.constant([]),
  media: fc.constant([]),
}) as fc.Arbitrary<ApplicationWithDetails>

describe("Application Detail Card Rendering", () => {
  test("rejection reason is displayed when present", () => {
    fc.assert(
      fc.property(applicationWithOptionalFieldsArbitrary, (application) => {
        const { container } = render(<ApplicationDetailCard application={application} />)

        if (application.rejection_reason) {
          // Check that rejection reason text is in the document
          expect(container.textContent).toContain("Rejection Reason")
          expect(container.textContent).toContain(application.rejection_reason)
        } else {
          // Check that rejection reason section is not present
          expect(container.textContent).not.toContain("Rejection Reason")
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("verification remarks are displayed when present", () => {
    fc.assert(
      fc.property(applicationWithOptionalFieldsArbitrary, (application) => {
        const { container } = render(<ApplicationDetailCard application={application} />)

        if (application.verification_remarks) {
          // Check that verification remarks text is in the document
          expect(container.textContent).toContain("Verification Remarks")
          expect(container.textContent).toContain(application.verification_remarks)
        } else {
          // Check that verification remarks section is not present
          expect(container.textContent).not.toContain("Verification Remarks")
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("all basic fields are always displayed", () => {
    fc.assert(
      fc.property(applicationWithOptionalFieldsArbitrary, (application) => {
        const { container } = render(<ApplicationDetailCard application={application} />)

        // Property name should always be displayed
        expect(container.textContent).toContain(application.property_name)

        // Status should always be displayed
        expect(container.textContent).toContain(application.status.replace(/_/g, " ").toUpperCase())

        // Verification status should always be displayed
        expect(container.textContent).toContain(application.verification_status.toUpperCase())

        // Property type should always be displayed
        expect(container.textContent).toContain("Property Type")

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("description is displayed when present", () => {
    fc.assert(
      fc.property(applicationWithOptionalFieldsArbitrary, (application) => {
        const { container } = render(<ApplicationDetailCard application={application} />)

        if (application.description) {
          expect(container.textContent).toContain(application.description)
        }

        return true
      }),
      { numRuns: 100 }
    )
  })
})
