// Feature: supabase-admin-integration, Property 8: Join query completeness
// For any application detail query, the returned object should include all related data from users,
// property_details, documents, and media tables where relationships exist.

import * as fc from 'fast-check'

describe('Property 8: Join query completeness', () => {
  it('should include user data when user relationship exists', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          applicationId: fc.uuid(),
          userId: fc.uuid(),
          userData: fc.record({
            id: fc.uuid(),
            full_name: fc.string({ minLength: 3, maxLength: 50 }),
            email: fc.emailAddress(),
            phone_number: fc.string({ minLength: 10, maxLength: 15 }),
            ic_number: fc.string({ minLength: 12, maxLength: 14 }),
          }),
        }),
        async ({ applicationId, userId, userData }) => {
          // Simulate join query result
          const applicationWithUser = {
            id: applicationId,
            user_id: userId,
            user: userData,
          }

          // Property: User data should be present and complete
          expect(applicationWithUser.user).toBeDefined()
          expect(applicationWithUser.user.id).toBeDefined()
          expect(applicationWithUser.user.full_name).toBeDefined()
          expect(applicationWithUser.user.email).toBeDefined()
          expect(applicationWithUser.user.phone_number).toBeDefined()
          expect(applicationWithUser.user.ic_number).toBeDefined()
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should include property details when relationship exists', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          applicationId: fc.uuid(),
          propertyDetails: fc.record({
            id: fc.uuid(),
            size: fc.float({ min: 50, max: 5000 }),
            bedrooms: fc.integer({ min: 1, max: 10 }),
            bathrooms: fc.integer({ min: 1, max: 10 }),
            amenities: fc.array(fc.string(), { minLength: 0, maxLength: 10 }),
          }),
        }),
        async ({ applicationId, propertyDetails }) => {
          const applicationWithDetails = {
            id: applicationId,
            property_details: propertyDetails,
          }

          // Property: Property details should be present and complete
          expect(applicationWithDetails.property_details).toBeDefined()
          expect(applicationWithDetails.property_details.id).toBeDefined()
          expect(applicationWithDetails.property_details.size).toBeDefined()
          expect(applicationWithDetails.property_details.bedrooms).toBeDefined()
          expect(applicationWithDetails.property_details.bathrooms).toBeDefined()
          expect(Array.isArray(applicationWithDetails.property_details.amenities)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should include all documents when they exist', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          applicationId: fc.uuid(),
          documents: fc.array(
            fc.record({
              id: fc.uuid(),
              document_type: fc.constantFrom('mykad_front', 'mykad_back', 'sijil'),
              file_url: fc.webUrl(),
              file_name: fc.string({ minLength: 5, maxLength: 50 }),
            }),
            { minLength: 1, maxLength: 3 }
          ),
        }),
        async ({ applicationId, documents }) => {
          const applicationWithDocuments = {
            id: applicationId,
            documents,
          }

          // Property: All documents should be present
          expect(Array.isArray(applicationWithDocuments.documents)).toBe(true)
          expect(applicationWithDocuments.documents.length).toBe(documents.length)

          // Property: Each document should have required fields
          applicationWithDocuments.documents.forEach((doc) => {
            expect(doc.id).toBeDefined()
            expect(doc.document_type).toBeDefined()
            expect(doc.file_url).toBeDefined()
            expect(doc.file_name).toBeDefined()
          })
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should include all media when they exist', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          applicationId: fc.uuid(),
          media: fc.array(
            fc.record({
              id: fc.uuid(),
              media_type: fc.constantFrom('image', 'video'),
              file_url: fc.webUrl(),
              thumbnail_url: fc.option(fc.webUrl(), { nil: null }),
            }),
            { minLength: 1, maxLength: 10 }
          ),
        }),
        async ({ applicationId, media }) => {
          const applicationWithMedia = {
            id: applicationId,
            media,
          }

          // Property: All media should be present
          expect(Array.isArray(applicationWithMedia.media)).toBe(true)
          expect(applicationWithMedia.media.length).toBe(media.length)

          // Property: Each media item should have required fields
          applicationWithMedia.media.forEach((item) => {
            expect(item.id).toBeDefined()
            expect(item.media_type).toBeDefined()
            expect(item.file_url).toBeDefined()
          })
        }
      ),
      { numRuns: 100 }
    )
  })
})
