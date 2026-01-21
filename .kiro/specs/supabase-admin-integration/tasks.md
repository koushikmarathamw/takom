# Implementation Plan

- [x] 1. Install Supabase dependencies and configure environment
  - Install @supabase/supabase-js and @supabase/ssr packages
  - Create .env.local file with Supabase URL and anon key from .env.dev
  - Verify environment variables are loaded correctly
  - _Requirements: 12.1, 12.2_

- [x] 2. Generate TypeScript types from Supabase schema
  - Create lib/types/database.ts with Database interface matching all tables
  - Define Row, Insert, and Update types for each table
  - Create enum types for status fields (ApplicationStatus, VerificationStatus, PropertyType)
  - Create ApplicationWithDetails and DashboardStats interfaces
  - Create PaginatedResponse generic interface
  - _Requirements: 15.1, 15.2, 15.3_

- [x] 3. Create Supabase client utilities
  - Create lib/supabase/client.ts for browser client using createBrowserClient
  - Create lib/supabase/server.ts for server client using createServerClient with cookie handling
  - Configure automatic session refresh in both clients
  - Add TypeScript generic for Database type
  - _Requirements: 12.3, 12.4, 12.5_

- [x] 4. Set up Supabase database schema
  - Create SQL migration file with users table schema
  - Create SQL migration file with admin_users table schema
  - Create SQL migration file with applications table schema
  - Create SQL migration file with property_details table schema
  - Create SQL migration file with documents table schema
  - Create SQL migration file with media table schema
  - Add foreign key constraints and indexes
  - Run migrations in Supabase dashboard
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [x] 5. Configure Row Level Security policies
  - Enable RLS on users table and create admin read policy
  - Enable RLS on admin_users table and create self-read and admin-read policies
  - Enable RLS on applications table and create admin read/update policies
  - Enable RLS on property_details table and create admin read policy
  - Enable RLS on documents table and create admin read policy
  - Enable RLS on media table and create admin read policy
  - Test RLS policies with authenticated and unauthenticated requests
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [x] 6. Set up Supabase Storage buckets
  - Create documents bucket with 10MB limit and PDF/image MIME types
  - Create images bucket with 10MB limit and JPEG/PNG MIME types
  - Create videos bucket with 100MB limit and MP4/MOV MIME types
  - Configure public read access for images and videos buckets
  - Configure authenticated access for documents bucket
  - Create storage helper functions for file upload
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 7. Implement authentication API routes
  - Replace app/api/auth/login/route.ts with Supabase Auth signInWithPassword
  - Add admin_users table check after successful authentication
  - Create app/api/auth/logout/route.ts with Supabase signOut
  - Create app/api/auth/session/route.ts to check current session
  - Update error handling to return appropriate status codes
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 7.1 Write property test for authentication session persistence
  - **Property 1: Authentication session persistence**
  - **Validates: Requirements 1.1, 1.3**

- [x] 8. Implement applications listing API
  - Create app/api/applications/route.ts GET handler
  - Add Supabase query with joins to users, property_details, documents, media tables
  - Implement pagination with page and limit parameters
  - Add filtering by status and verification_status
  - Add search functionality for property_name and user full_name
  - Add sorting by submitted_at, property_name, status
  - Return PaginatedResponse with data, total, page, limit, totalPages
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [x] 8.1 Write property test for pagination consistency
  - **Property 5: Pagination consistency**
  - **Validates: Requirements 5.1**

- [x] 8.2 Write property test for search functionality accuracy
  - **Property 9: Search functionality accuracy**
  - **Validates: Requirements 5.5**

- [x] 9. Implement application detail API
  - Create app/api/applications/[id]/route.ts GET handler
  - Query application by ID with joins to all related tables
  - Return ApplicationWithDetails object
  - Handle not found case with 404 status
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [x] 9.1 Write property test for join query completeness
  - **Property 8: Join query completeness**
  - **Validates: Requirements 6.2, 6.3, 6.4, 6.5_

- [x] 10. Implement application status update API
  - Create app/api/applications/[id]/status/route.ts PATCH handler
  - Add status transition validation logic
  - Update status, reviewed_at, rejection_reason, verification_status fields
  - Return updated application record
  - Handle invalid transitions with 400 error
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 10.1 Write property test for status transition validation
  - **Property 4: Status transition validation**
  - **Validates: Requirements 7.4**

- [x] 11. Implement users listing API
  - Create app/api/users/route.ts GET handler
  - Add Supabase query with pagination
  - Add filtering by status
  - Add search functionality for name, email, phone_number, ic_number
  - Add sorting by created_at and full_name
  - Include application count for each user using aggregation
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 12. Implement dashboard statistics API
  - Create app/api/dashboard/stats/route.ts GET handler
  - Query total applications count grouped by status
  - Query total users count grouped by status
  - Query applications submitted in last 30 days
  - Query pending review applications count
  - Query approved applications in last 30 days
  - Return DashboardStats object
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

- [x] 12.1 Write property test for dashboard statistics accuracy
  - **Property 10: Dashboard statistics accuracy**
  - **Validates: Requirements 9.1**

- [x] 13. Implement CSV export functionality
  - Create app/api/reports/applications/csv/route.ts GET handler
  - Query applications with filters (status, date range)
  - Create convertToCSV helper function
  - Format data with headers: Application ID, Property Name, Owner Name, Email, Phone, IC Number, Status, Verification Status, Submitted Date, Location
  - Return CSV with appropriate content-type and content-disposition headers
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 13.1 Create app/api/reports/users/csv/route.ts for users export
  - Query users with filters
  - Format as CSV with user fields
  - Return CSV response
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 13.2 Write property test for CSV export completeness
  - **Property 6: CSV export completeness**
  - **Validates: Requirements 10.4**

- [x] 14. Implement file upload API
  - Create app/api/upload/route.ts POST handler
  - Validate file type against allowed MIME types
  - Validate file size against bucket limits
  - Upload file to appropriate Supabase Storage bucket
  - Return public URL of uploaded file
  - Handle upload errors with specific error messages
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 14.1 Write property test for file upload validation
  - **Property 7: File upload validation**
  - **Validates: Requirements 11.1, 11.2**

- [x] 15. Update frontend to use new API routes
  - Update lib/api-client.ts to remove dummyjson base URL
  - Update authentication flow to use new Supabase auth routes
  - Update applications page to use new applications API
  - Update users page to use new users API
  - Update dashboard to use new stats API
  - Update CSV export buttons to use new report routes
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [x] 16. Add error handling and validation
  - Create lib/utils/errors.ts with error response helpers
  - Add try-catch blocks to all API routes
  - Implement validation for all API inputs
  - Add specific error messages for each error type
  - Test error scenarios (invalid credentials, expired session, invalid data)
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [x] 17. Write property test for RLS policy enforcement
  - **Property 3: RLS policy enforcement**
  - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**

- [x] 18. Write property test for database query result type safety
  - **Property 2: Database query result type safety**
  - **Validates: Requirements 15.1, 15.4**

- [x] 19. Write property test for session expiration handling
  - **Property 11: Session expiration handling**
  - **Validates: Requirements 1.6, 1.7**

- [x] 20. Write property test for foreign key integrity
  - **Property 12: Foreign key integrity**
  - **Validates: Requirements 2.7**

- [x] 21. Create seed data for testing
  - Create scripts/seed.ts to populate test data
  - Add sample admin users to admin_users table
  - Add sample homeowners to users table
  - Add sample applications with various statuses
  - Add sample property details, documents, and media records
  - Run seed script and verify data in Supabase dashboard
  - _Requirements: All_

- [x] 22. Fix TypeScript and linting errors
  - Run npm run build to check for TypeScript errors
  - Fix all type errors in API routes and components
  - Run npm run lint to check for linting errors
  - Fix all linting errors
  - Ensure strict mode compliance
  - _Requirements: 15.5_

- [x] 23. Test complete integration
  - Test login with admin credentials
  - Test applications listing with filters and pagination
  - Test application detail view
  - Test status updates (approve, reject)
  - Test users listing
  - Test dashboard statistics display
  - Test CSV export downloads
  - Verify all data matches Supabase database
  - _Requirements: All_

- [x] 24. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
