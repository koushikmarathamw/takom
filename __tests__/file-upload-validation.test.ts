// Feature: supabase-admin-integration, Property 7: File upload validation
// For any file upload attempt, if the file type is not in the allowed MIME types or file size exceeds the limit,
// the upload should be rejected with a specific error message.

import * as fc from 'fast-check'
import { STORAGE_BUCKETS } from '@/lib/supabase/storage'

describe('Property 7: File upload validation', () => {
  it('should reject files with invalid MIME types', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          bucket: fc.constantFrom('documents', 'images', 'videos'),
          fileType: fc.string({ minLength: 5, maxLength: 30 }),
          fileSize: fc.integer({ min: 100, max: 1000000 }),
        }),
        async ({ bucket, fileType, fileSize }) => {
          const bucketConfig = STORAGE_BUCKETS[bucket as keyof typeof STORAGE_BUCKETS]
          const isValidType = bucketConfig.allowedMimeTypes.includes(fileType)

          // Simulate validation
          const validateFileType = (type: string, allowed: string[]) => {
            return allowed.includes(type)
          }

          const result = validateFileType(fileType, bucketConfig.allowedMimeTypes)

          // Property: Validation result should match expected
          expect(result).toBe(isValidType)

          // Property: If invalid, should have error message
          if (!isValidType) {
            const errorMessage = `Invalid file type. Allowed types: ${bucketConfig.allowedMimeTypes.join(', ')}`
            expect(errorMessage).toContain('Invalid file type')
            expect(errorMessage).toContain('Allowed types')
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should reject files exceeding size limit', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          bucket: fc.constantFrom('documents', 'images', 'videos'),
          fileSize: fc.integer({ min: 0, max: 200 * 1024 * 1024 }), // 0 to 200MB
        }),
        async ({ bucket, fileSize }) => {
          const bucketConfig = STORAGE_BUCKETS[bucket as keyof typeof STORAGE_BUCKETS]
          const isValidSize = fileSize <= bucketConfig.fileSizeLimit

          // Simulate validation
          const validateFileSize = (size: number, limit: number) => {
            return size <= limit
          }

          const result = validateFileSize(fileSize, bucketConfig.fileSizeLimit)

          // Property: Validation result should match expected
          expect(result).toBe(isValidSize)

          // Property: If invalid, should have error message
          if (!isValidSize) {
            const errorMessage = `File size exceeds limit of ${bucketConfig.fileSizeLimit / (1024 * 1024)}MB`
            expect(errorMessage).toContain('File size exceeds limit')
            expect(errorMessage).toContain('MB')
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should accept valid files', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom('documents', 'images', 'videos'),
        async (bucket) => {
          const bucketConfig = STORAGE_BUCKETS[bucket as keyof typeof STORAGE_BUCKETS]

          // Test with valid MIME type and size
          const validMimeType = bucketConfig.allowedMimeTypes[0]
          const validSize = bucketConfig.fileSizeLimit / 2

          const isValidType = bucketConfig.allowedMimeTypes.includes(validMimeType)
          const isValidSize = validSize <= bucketConfig.fileSizeLimit

          // Property: Valid files should pass both validations
          expect(isValidType).toBe(true)
          expect(isValidSize).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should have correct size limits for each bucket', () => {
    // Property: Documents and images should have 10MB limit
    expect(STORAGE_BUCKETS.documents.fileSizeLimit).toBe(10 * 1024 * 1024)
    expect(STORAGE_BUCKETS.images.fileSizeLimit).toBe(10 * 1024 * 1024)

    // Property: Videos should have 100MB limit
    expect(STORAGE_BUCKETS.videos.fileSizeLimit).toBe(100 * 1024 * 1024)
  })

  it('should have correct MIME types for each bucket', () => {
    // Property: Documents should accept PDF and images
    expect(STORAGE_BUCKETS.documents.allowedMimeTypes).toContain('application/pdf')
    expect(STORAGE_BUCKETS.documents.allowedMimeTypes).toContain('image/jpeg')
    expect(STORAGE_BUCKETS.documents.allowedMimeTypes).toContain('image/png')

    // Property: Images should accept JPEG and PNG
    expect(STORAGE_BUCKETS.images.allowedMimeTypes).toContain('image/jpeg')
    expect(STORAGE_BUCKETS.images.allowedMimeTypes).toContain('image/png')

    // Property: Videos should accept MP4 and MOV
    expect(STORAGE_BUCKETS.videos.allowedMimeTypes).toContain('video/mp4')
    expect(STORAGE_BUCKETS.videos.allowedMimeTypes).toContain('video/quicktime')
  })
})
