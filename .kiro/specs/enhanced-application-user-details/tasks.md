# Implementation Plan

- [x] 1. Create API route for single application detail
  - Create `/app/api/applications/[id]/route.ts` with GET handler
  - Implement Supabase query with joins for users, property_details, documents, and media tables
  - Add authentication check and return 401 if not authenticated
  - Return 404 if application not found
  - Use ApplicationWithDetails type from database.ts
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6, 2.7_

- [x] 1.1 Write property test for application detail API response structure
  - **Property 5: Application detail page displays all basic fields**
  - **Validates: Requirements 2.2**

- [x] 2. Create API route for single user detail
  - Create `/app/api/users/[id]/route.ts` with GET handler
  - Implement Supabase query to fetch user by ID
  - Fetch all applications for the user with basic details
  - Count total applications for the user
  - Add authentication check and return 401 if not authenticated
  - Return 404 if user not found
  - Create UserWithApplications type if not exists
  - _Requirements: 4.1, 4.2, 4.3_

- [x] 2.1 Write property test for user detail API response structure
  - **Property 15: User detail page displays all user fields**
  - **Validates: Requirements 4.2**

- [x] 3. Create application detail page component
  - Create `/app/applications/[id]/page.tsx` as a client component
  - Extract application ID from URL params using Next.js useParams
  - Implement data fetching from `/api/applications/[id]` on component mount
  - Add loading state with spinner
  - Add error state with error message and back button
  - Implement authentication check and redirect to login if needed
  - _Requirements: 2.1, 5.1, 5.2, 5.3, 5.4_

- [x] 4. Create application detail card component
  - Create `/components/applications/application-detail-card.tsx`
  - Accept ApplicationWithDetails as prop
  - Display property name as heading
  - Display property type, description, status, and verification status
  - Use color-coded badges for status and verification status (reuse existing badge styles)
  - Display submission date and review date if available
  - Display rejection reason prominently if present
  - Display verification remarks if present
  - _Requirements: 2.2, 2.9_

- [x] 4.1 Write property test for application detail card rendering
  - **Property 11: Rejection reason and verification remarks are displayed when present**
  - **Validates: Requirements 2.9**

- [x] 5. Create property details section component
  - Create `/components/applications/property-details-section.tsx`
  - Accept property_details object as prop (can be null)
  - Display "Property Details" section heading
  - Display size, floors, ownership type in a grid layout
  - Display bedrooms, bathrooms, expected capacity
  - Display location address
  - Handle null values by showing "Not provided" placeholders
  - Use card/section styling consistent with existing components
  - _Requirements: 2.4, 2.8_

- [x] 6. Create amenities display within property details section
  - Within property-details-section.tsx, add amenities rendering
  - Display amenities array as badges/chips
  - Handle empty amenities array with "No amenities listed" message
  - Use existing badge component from UI library
  - _Requirements: 2.5, 2.8_

- [x] 6.1 Write property test for amenities rendering completeness
  - **Property 8: All amenities are rendered**
  - **Validates: Requirements 2.5**

- [x] 7. Create documents section component
  - Create `/components/applications/documents-section.tsx`
  - Accept documents array as prop
  - Display "Documents" section heading
  - Render document cards for each document in array
  - Group documents by type (MyKad front, MyKad back, SIJIL)
  - Display document type, file name, and file size
  - Add download/view link for each document using file_url
  - Handle empty documents array with "No documents uploaded" message
  - Display placeholder cards for missing required documents
  - _Requirements: 2.6, 2.8_

- [x] 7.1 Write property test for documents rendering completeness
  - **Property 9: All documents are rendered with links**
  - **Validates: Requirements 2.6**

- [x] 8. Create media gallery component
  - Create `/components/applications/media-gallery.tsx`
  - Accept media array as prop
  - Display "Media Gallery" section heading
  - Render media items in a responsive grid (2-3 columns on desktop, 1-2 on mobile)
  - Display image thumbnails using Next.js Image component
  - Display video thumbnails with play icon overlay
  - Show video duration for video files
  - Implement click handler to open full-size view (can use simple modal or lightbox)
  - Handle empty media array with "No media uploaded" message
  - Add error handling for failed image loads with fallback placeholder
  - _Requirements: 2.7, 2.8, 6.5_

- [x] 8.1 Write property test for media rendering completeness
  - **Property 10: All media items are rendered**
  - **Validates: Requirements 2.7**

- [x] 9. Create owner information section in application detail page
  - Within application detail page, add section for owner information
  - Display user data from application.user relationship
  - Show full name, email, phone number, IC number, and address
  - Handle null user relationship with "Owner information unavailable" message
  - Use card styling consistent with other sections
  - _Requirements: 2.3, 2.8_

- [x] 9.1 Write property test for user relationship fields rendering
  - **Property 6: Application detail page displays all user relationship fields**
  - **Validates: Requirements 2.3**

- [x] 10. Integrate all sections into application detail page
  - Import and render application-detail-card component
  - Import and render owner information section
  - Import and render property-details-section component
  - Import and render documents-section component
  - Import and render media-gallery component
  - Add "Back to Applications" button with navigation to /applications
  - Implement responsive layout (stack sections vertically on mobile)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 6.1, 6.2, 6.3_

- [x] 11. Update applications table to link to detail pages
  - Modify `/components/applications/applications-table.tsx`
  - Change "View" button to use Next.js Link component
  - Link to `/applications/[id]` route
  - Alternatively, update onViewDetails to navigate instead of opening modal
  - _Requirements: 2.1_

- [x] 12. Create user detail page component
  - Create `/app/users/[id]/page.tsx` as a client component
  - Extract user ID from URL params using Next.js useParams
  - Implement data fetching from `/api/users/[id]` on component mount
  - Add loading state with spinner
  - Add error state with error message and back button
  - Implement authentication check and redirect to login if needed
  - _Requirements: 4.1, 5.1, 5.2, 5.3, 5.4_

- [x] 13. Create user detail card component
  - Create `/components/users/user-detail-card.tsx`
  - Accept user object as prop
  - Display full name as heading with avatar/initial
  - Display email, phone number, IC number, and address
  - Display role with badge
  - Display status with color-coded badge
  - Display account creation date
  - Use card styling consistent with application detail card
  - _Requirements: 4.2_

- [x] 13.1 Write property test for user detail card rendering
  - **Property 15: User detail page displays all user fields**
  - **Validates: Requirements 4.2**

- [x] 14. Create user applications list component
  - Create `/components/users/user-applications-list.tsx`
  - Accept applications array and userId as props
  - Display "Applications" section heading with count badge
  - Render application cards in a grid or list layout
  - For each application, display property name, property type, status, verification status, and submission date
  - Use color-coded badges for status
  - Make each application card clickable/linkable to application detail page
  - Handle empty applications array with "No applications submitted" message
  - _Requirements: 4.3, 4.4, 4.5, 4.6_

- [x] 14.1 Write property test for user applications rendering
  - **Property 16: User detail page displays all user applications**
  - **Validates: Requirements 4.3**

- [x] 14.2 Write property test for application fields in user applications list
  - **Property 17: User applications display all required fields**
  - **Validates: Requirements 4.4**

- [x] 15. Integrate user detail card and applications list into user detail page
  - Import and render user-detail-card component
  - Import and render user-applications-list component
  - Add "Back to Users" button with navigation to /users
  - Implement responsive layout
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 6.1, 6.2, 6.3_

- [x] 16. Update users table to link to detail pages
  - Modify `/components/users/users-table.tsx`
  - Change "View" button to use Next.js Link component
  - Link to `/users/[id]` route
  - Alternatively, update onViewDetails to navigate instead of opening modal
  - _Requirements: 4.1_

- [x] 17. Enhance applications list with improved filtering
  - Modify `/app/applications/page.tsx` to support status and verification status filters
  - Add filter dropdowns for status and verification status
  - Update API call to include filter parameters
  - Ensure filters work correctly with search
  - _Requirements: 1.3, 1.4_

- [x] 17.1 Write property test for application status filtering
  - **Property 3: Status filter returns only matching applications**
  - **Validates: Requirements 1.3**

- [x] 17.2 Write property test for application verification status filtering
  - **Property 4: Verification status filter returns only matching applications**
  - **Validates: Requirements 1.4**

- [x] 17.3 Write property test for application search filtering
  - **Property 2: Search filter matches property or owner name**
  - **Validates: Requirements 1.2**

- [x] 18. Enhance users list with improved filtering
  - Modify `/app/users/page.tsx` to ensure status filter works correctly
  - Verify search functionality works across all specified fields
  - _Requirements: 3.2, 3.3_

- [x] 18.1 Write property test for user status filtering
  - **Property 14: User status filter returns only matching users**
  - **Validates: Requirements 3.3**

- [x] 18.2 Write property test for user search filtering
  - **Property 13: User search filter matches multiple fields**
  - **Validates: Requirements 3.2**

- [x] 19. Add loading indicators to all data fetching components
  - Ensure application detail page shows loading spinner
  - Ensure user detail page shows loading spinner
  - Ensure list pages show loading indicators
  - Use consistent loading component/spinner across all pages
  - _Requirements: 5.4_

- [x] 19.1 Write property test for loading indicators
  - **Property 18: Loading indicators are shown during data fetch**
  - **Validates: Requirements 5.4**

- [x] 20. Implement comprehensive error handling
  - Add try-catch blocks in all API routes
  - Add error boundaries to page components
  - Implement network error handling with user-friendly messages
  - Implement 401 error handling with redirect to login
  - Implement 404 error handling with appropriate messages
  - Implement 500 error handling with retry options
  - Add console logging for debugging
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 21. Add accessibility features
  - Add alt text to all images in media gallery
  - Ensure all interactive elements are keyboard accessible
  - Add visible focus indicators to buttons and links
  - Use semantic HTML elements (section, article, nav)
  - Add ARIA labels where needed
  - Test with keyboard navigation
  - _Requirements: 6.4_

- [x] 21.1 Write property test for focus indicators
  - **Property 19: Focused elements have visible focus indicators**
  - **Validates: Requirements 6.4**

- [x] 22. Optimize responsive design
  - Test application detail page on mobile, tablet, and desktop
  - Test user detail page on mobile, tablet, and desktop
  - Ensure tables are scrollable on small screens
  - Ensure images scale appropriately
  - Verify touch targets are large enough on mobile (minimum 44x44px)
  - _Requirements: 6.1, 6.2, 6.3_

- [x] 23. Add TypeScript type safety improvements
  - Ensure all components use proper TypeScript types
  - Add type guards for null checks where needed
  - Verify API responses match TypeScript interfaces
  - Fix any TypeScript errors or warnings
  - _Requirements: 7.2_

- [x] 23.1 Write unit tests for type guards and validation functions

- [x] 24. Code cleanup and refactoring
  - Remove unused imports and variables
  - Ensure consistent code formatting
  - Add JSDoc comments to complex functions
  - Verify all components follow naming conventions
  - Ensure file organization matches design document
  - Remove any console.log statements used for debugging
  - _Requirements: 7.1, 7.3, 7.4, 7.5_

- [x] 25. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
