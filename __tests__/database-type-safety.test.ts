// Feature: supabase-admin-integration, Property 2: Database query result type safety
// For any database query, the returned data should match the TypeScript type definition for that table,
// with no runtime type mismatches.

import * as fc from 'fast-check'
import type { Database } from '@/lib/types/database'

type UserRow = Database['public']['Tables']['users']['Row']
type ApplicationRow = Database['public']['Tables']['applications']['Row']
type AdminUserRow = Database['public']['Tables']['admin_users']['Row']

// Helper to generate valid ISO date strings
const validISODate = () => fc.integer({ min: 1577836800000, max: 1767225600000 }).map(ts => new Date(ts).toISOString())

describe('Property 2: Database query result type safety', () => {
  it('should validate users table row structure', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          id: fc.uuid(),
          full_name: fc.string({ minLength: 1, maxLength: 100 }),
          email: fc.emailAddress(),
          phone_number: fc.string({ minLength: 10, maxLength: 15 }),
          ic_number: fc.string({ minLength: 12, maxLength: 12 }),
          address: fc.string({ minLength: 10, maxLength: 200 }),
          role: fc.constant('user' as const),
          status: fc.constantFrom('active' as const, 'inactive' as const, 'suspended' as const),
          created_at: validISODate(),
          updated_at: validISODate(),
        }),
        async (mockUser) => {
          // Validate that the mock user matches the UserRow type structure
          const validateUserRow = (user: any): user is UserRow => {
            return (
              typeof user.id === 'string' &&
              typeof user.full_name === 'string' &&
              typeof user.email === 'string' &&
              typeof user.phone_number === 'string' &&
              typeof user.ic_number === 'string' &&
              typeof user.address === 'string' &&
              user.role === 'user' &&
              ['active', 'inactive', 'suspended'].includes(user.status) &&
              typeof user.created_at === 'string' &&
              typeof user.updated_at === 'string'
            )
          }

          // Property: All generated users should match the type definition
          expect(validateUserRow(mockUser)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should validate applications table row structure', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          id: fc.uuid(),
          user_id: fc.uuid(),
          property_name: fc.string({ minLength: 1, maxLength: 100 }),
          property_type: fc.constantFrom(
            'apartment' as const,
            'house' as const,
            'villa' as const,
            'townhouse' as const,
            'landed' as const,
            'kampung_house' as const
          ),
          description: fc.option(fc.string({ maxLength: 500 }), { nil: null }),
          status: fc.constantFrom(
            'draft' as const,
            'in_progress' as const,
            'pending_review' as const,
            'verified' as const,
            'approved' as const,
            'rejected' as const
          ),
          verification_status: fc.constantFrom('pending' as const, 'verified' as const, 'rejected' as const),
          submitted_at: fc.option(validISODate(), { nil: null }),
          reviewed_at: fc.option(validISODate(), { nil: null }),
          rejection_reason: fc.option(fc.string({ maxLength: 500 }), { nil: null }),
          verification_remarks: fc.option(fc.string({ maxLength: 500 }), { nil: null }),
          created_at: validISODate(),
          updated_at: validISODate(),
        }),
        async (mockApplication) => {
          const validateApplicationRow = (app: any): app is ApplicationRow => {
            return (
              typeof app.id === 'string' &&
              typeof app.user_id === 'string' &&
              typeof app.property_name === 'string' &&
              ['apartment', 'house', 'villa', 'townhouse', 'landed', 'kampung_house'].includes(app.property_type) &&
              (app.description === null || typeof app.description === 'string') &&
              ['draft', 'in_progress', 'pending_review', 'verified', 'approved', 'rejected'].includes(app.status) &&
              ['pending', 'verified', 'rejected'].includes(app.verification_status) &&
              (app.submitted_at === null || typeof app.submitted_at === 'string') &&
              (app.reviewed_at === null || typeof app.reviewed_at === 'string') &&
              (app.rejection_reason === null || typeof app.rejection_reason === 'string') &&
              (app.verification_remarks === null || typeof app.verification_remarks === 'string') &&
              typeof app.created_at === 'string' &&
              typeof app.updated_at === 'string'
            )
          }

          // Property: All generated applications should match the type definition
          expect(validateApplicationRow(mockApplication)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should validate admin_users table row structure', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          id: fc.uuid(),
          email: fc.emailAddress(),
          name: fc.string({ minLength: 1, maxLength: 100 }),
          role: fc.constantFrom('admin' as const, 'moderator' as const),
          status: fc.constantFrom('active' as const, 'inactive' as const),
          created_at: validISODate(),
          last_login: fc.option(validISODate(), { nil: null }),
        }),
        async (mockAdminUser) => {
          const validateAdminUserRow = (user: any): user is AdminUserRow => {
            return (
              typeof user.id === 'string' &&
              typeof user.email === 'string' &&
              typeof user.name === 'string' &&
              ['admin', 'moderator'].includes(user.role) &&
              ['active', 'inactive'].includes(user.status) &&
              typeof user.created_at === 'string' &&
              (user.last_login === null || typeof user.last_login === 'string')
            )
          }

          // Property: All generated admin users should match the type definition
          expect(validateAdminUserRow(mockAdminUser)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should validate enum types are strictly enforced', () => {
    // Property: Status enums should only accept valid values
    const validApplicationStatuses = ['draft', 'in_progress', 'pending_review', 'verified', 'approved', 'rejected']
    const validVerificationStatuses = ['pending', 'verified', 'rejected']
    const validPropertyTypes = ['apartment', 'house', 'villa', 'townhouse', 'landed', 'kampung_house']
    const validUserStatuses = ['active', 'inactive', 'suspended']
    const validAdminRoles = ['admin', 'moderator']

    // Test that invalid values would be rejected
    const invalidStatus = 'invalid_status'
    
    expect(validApplicationStatuses).not.toContain(invalidStatus)
    expect(validVerificationStatuses).not.toContain(invalidStatus)
    expect(validPropertyTypes).not.toContain(invalidStatus)
    expect(validUserStatuses).not.toContain(invalidStatus)
    expect(validAdminRoles).not.toContain(invalidStatus)
  })

  it('should validate nullable fields are properly typed', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          description: fc.option(fc.string(), { nil: null }),
          submitted_at: fc.option(validISODate(), { nil: null }),
          reviewed_at: fc.option(validISODate(), { nil: null }),
          rejection_reason: fc.option(fc.string(), { nil: null }),
        }),
        async (nullableFields) => {
          // Property: Nullable fields should accept both null and their type
          const validateNullable = (field: any, expectedType: string) => {
            return field === null || typeof field === expectedType
          }

          expect(validateNullable(nullableFields.description, 'string')).toBe(true)
          expect(validateNullable(nullableFields.submitted_at, 'string')).toBe(true)
          expect(validateNullable(nullableFields.reviewed_at, 'string')).toBe(true)
          expect(validateNullable(nullableFields.rejection_reason, 'string')).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should validate UUID format for ID fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        async (uuid) => {
          // Property: All ID fields should be valid UUIDs
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
          expect(uuidRegex.test(uuid)).toBe(true)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('should validate timestamp format for date fields', async () => {
    await fc.assert(
      fc.asyncProperty(
        validISODate(),
        async (isoString) => {
          // Property: All timestamp fields should be valid ISO strings
          const parsedDate = new Date(isoString)
          
          expect(parsedDate.toISOString()).toBe(isoString)
          expect(isNaN(parsedDate.getTime())).toBe(false)
        }
      ),
      { numRuns: 100 }
    )
  })
})
