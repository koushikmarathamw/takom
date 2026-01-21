/**
 * Feature: enhanced-application-user-details, Property 8: All amenities are rendered
 * Validates: Requirements 2.5
 */

import * as fc from "fast-check"
import { render } from "@testing-library/react"
import PropertyDetailsSection from "@/components/applications/property-details-section"
import type { ApplicationWithDetails } from "@/lib/types/database"

// Arbitrary for property details with amenities
const propertyDetailsArbitrary = fc.record({
  id: fc.uuid(),
  size: fc.oneof(fc.float({ min: 100, max: 10000 }), fc.constant(null)),
  floors: fc.oneof(fc.integer({ min: 1, max: 10 }), fc.constant(null)),
  ownership_type: fc.oneof(fc.string({ maxLength: 50 }), fc.constant(null)),
  bedrooms: fc.oneof(fc.integer({ min: 1, max: 20 }), fc.constant(null)),
  bathrooms: fc.oneof(fc.integer({ min: 1, max: 10 }), fc.constant(null)),
  amenities: fc.array(fc.string({ minLength: 3, maxLength: 30 }), { minLength: 0, maxLength: 15 }),
  latitude: fc.oneof(fc.float({ min: -90, max: 90 }), fc.constant(null)),
  longitude: fc.oneof(fc.float({ min: -180, max: 180 }), fc.constant(null)),
  location_address: fc.oneof(fc.string({ minLength: 10, maxLength: 200 }), fc.constant(null)),
  expected_capacity: fc.oneof(fc.integer({ min: 1, max: 100 }), fc.constant(null)),
}) as fc.Arbitrary<NonNullable<ApplicationWithDetails["property_details"]>>

describe("Property Details Amenities Rendering", () => {
  test("all amenities are rendered as badges", () => {
    fc.assert(
      fc.property(propertyDetailsArbitrary, (propertyDetails) => {
        const { container } = render(<PropertyDetailsSection propertyDetails={propertyDetails} />)

        if (propertyDetails.amenities && propertyDetails.amenities.length > 0) {
          // Check that each amenity is present in the rendered output
          propertyDetails.amenities.forEach((amenity) => {
            expect(container.textContent).toContain(amenity)
          })

          // Count the number of amenity badges rendered
          // We can't directly count badges, but we can verify all amenities are in the text
          const renderedText = container.textContent || ""
          const amenitiesFound = propertyDetails.amenities.filter((amenity) => renderedText.includes(amenity))

          // All amenities should be found in the rendered output
          expect(amenitiesFound.length).toBe(propertyDetails.amenities.length)
        } else {
          // If no amenities, should show "No amenities listed"
          expect(container.textContent).toContain("No amenities listed")
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("amenities count matches array length", () => {
    fc.assert(
      fc.property(propertyDetailsArbitrary, (propertyDetails) => {
        const { container } = render(<PropertyDetailsSection propertyDetails={propertyDetails} />)

        if (propertyDetails.amenities && propertyDetails.amenities.length > 0) {
          // Verify that the number of unique amenities in the text matches the array length
          const renderedText = container.textContent || ""
          const foundAmenities = propertyDetails.amenities.filter((amenity) => renderedText.includes(amenity))

          expect(foundAmenities.length).toBe(propertyDetails.amenities.length)
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("empty amenities array shows appropriate message", () => {
    fc.assert(
      fc.property(
        fc.record({
          ...propertyDetailsArbitrary.value,
          amenities: fc.constant([]),
        }),
        (propertyDetails) => {
          const { container } = render(<PropertyDetailsSection propertyDetails={propertyDetails} />)

          expect(container.textContent).toContain("No amenities listed")

          return true
        }
      ),
      { numRuns: 50 }
    )
  })

  test("null property details shows not provided message", () => {
    const { container } = render(<PropertyDetailsSection propertyDetails={null} />)

    expect(container.textContent).toContain("Property details not provided")
  })
})
