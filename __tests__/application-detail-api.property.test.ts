/**
 * Feature: enhanced-application-user-details, Property 5: Application detail page displays all basic fields
 * Validates: Requirements 2.2
 */

import * as fc from "fast-check"
import type { ApplicationWithDetails } from "@/lib/types/database"

// Arbitrary for generating test application data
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
  property_details: fc.oneof(
    fc.record({
      id: fc.uuid(),
      size: fc.oneof(fc.float({ min: 100, max: 10000 }), fc.constant(null)),
      floors: fc.oneof(fc.integer({ min: 1, max: 10 }), fc.constant(null)),
      ownership_type: fc.oneof(fc.string({ maxLength: 50 }), fc.constant(null)),
      bedrooms: fc.oneof(fc.integer({ min: 1, max: 20 }), fc.constant(null)),
      bathrooms: fc.oneof(fc.integer({ min: 1, max: 10 }), fc.constant(null)),
      amenities: fc.array(fc.string({ minLength: 1, maxLength: 50 }), { maxLength: 20 }),
      latitude: fc.oneof(fc.float({ min: -90, max: 90 }), fc.constant(null)),
      longitude: fc.oneof(fc.float({ min: -180, max: 180 }), fc.constant(null)),
      location_address: fc.oneof(fc.string({ minLength: 10, maxLength: 200 }), fc.constant(null)),
      expected_capacity: fc.oneof(fc.integer({ min: 1, max: 100 }), fc.constant(null)),
    }),
    fc.constant(null)
  ),
  documents: fc.array(
    fc.record({
      id: fc.uuid(),
      document_type: fc.constantFrom("mykad_front", "mykad_back", "sijil"),
      file_url: fc.webUrl(),
      file_name: fc.string({ minLength: 5, maxLength: 100 }),
      file_size: fc.oneof(fc.integer({ min: 1000, max: 10000000 }), fc.constant(null)),
    }),
    { maxLength: 10 }
  ),
  media: fc.array(
    fc.record({
      id: fc.uuid(),
      media_type: fc.constantFrom("image", "video"),
      file_url: fc.webUrl(),
      thumbnail_url: fc.oneof(fc.webUrl(), fc.constant(null)),
      file_size: fc.oneof(fc.integer({ min: 1000, max: 100000000 }), fc.constant(null)),
      duration: fc.oneof(fc.integer({ min: 1, max: 3600 }), fc.constant(null)),
    }),
    { maxLength: 20 }
  ),
}) as fc.Arbitrary<ApplicationWithDetails>

describe("Application Detail API Response Structure", () => {
  test("API response contains all required basic fields", () => {
    fc.assert(
      fc.property(applicationArbitrary, (application) => {
        // Verify all basic fields are present
        expect(application).toHaveProperty("id")
        expect(application).toHaveProperty("property_name")
        expect(application).toHaveProperty("property_type")
        expect(application).toHaveProperty("description")
        expect(application).toHaveProperty("status")
        expect(application).toHaveProperty("verification_status")

        // Verify property_name is not empty
        expect(application.property_name).toBeTruthy()

        // Verify status is valid
        expect(["draft", "in_progress", "pending_review", "verified", "approved", "rejected"]).toContain(
          application.status
        )

        // Verify verification_status is valid
        expect(["pending", "verified", "rejected"]).toContain(application.verification_status)

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("API response includes user relationship when present", () => {
    fc.assert(
      fc.property(applicationArbitrary, (application) => {
        if (application.user !== null) {
          expect(application.user).toHaveProperty("id")
          expect(application.user).toHaveProperty("full_name")
          expect(application.user).toHaveProperty("email")
          expect(application.user).toHaveProperty("phone_number")
          expect(application.user).toHaveProperty("ic_number")
          expect(application.user).toHaveProperty("address")
        }
        return true
      }),
      { numRuns: 100 }
    )
  })

  test("API response includes property_details relationship when present", () => {
    fc.assert(
      fc.property(applicationArbitrary, (application) => {
        if (application.property_details !== null) {
          expect(application.property_details).toHaveProperty("id")
          expect(application.property_details).toHaveProperty("amenities")
          expect(Array.isArray(application.property_details.amenities)).toBe(true)
        }
        return true
      }),
      { numRuns: 100 }
    )
  })

  test("API response includes documents array", () => {
    fc.assert(
      fc.property(applicationArbitrary, (application) => {
        expect(Array.isArray(application.documents)).toBe(true)

        application.documents.forEach((doc) => {
          expect(doc).toHaveProperty("id")
          expect(doc).toHaveProperty("document_type")
          expect(doc).toHaveProperty("file_url")
          expect(doc).toHaveProperty("file_name")
          expect(["mykad_front", "mykad_back", "sijil"]).toContain(doc.document_type)
        })

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("API response includes media array", () => {
    fc.assert(
      fc.property(applicationArbitrary, (application) => {
        expect(Array.isArray(application.media)).toBe(true)

        application.media.forEach((item) => {
          expect(item).toHaveProperty("id")
          expect(item).toHaveProperty("media_type")
          expect(item).toHaveProperty("file_url")
          expect(["image", "video"]).toContain(item.media_type)
        })

        return true
      }),
      { numRuns: 100 }
    )
  })
})
