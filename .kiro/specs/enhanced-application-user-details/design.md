# Design Document

## Overview

This design document outlines the implementation approach for enhancing the application and user listing pages with comprehensive detail views. The solution builds upon the existing Next.js 14 application with App Router, Supabase backend, and TypeScript. The design focuses on creating dedicated detail pages that leverage Supabase's relational query capabilities to fetch and display all related data through foreign key relationships.

The implementation will create new route pages for application and user details, enhance the existing API routes to support single-record fetching with full relationship data, and build reusable UI components for displaying complex nested data structures.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js App Router                       │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐         ┌──────────────┐                  │
│  │ Applications │         │    Users     │                  │
│  │  List Page   │         │  List Page   │                  │
│  └──────┬───────┘         └──────┬───────┘                  │
│         │                        │                           │
│         ▼                        ▼                           │
│  ┌──────────────┐         ┌──────────────┐                  │
│  │ Application  │         │     User     │                  │
│  │ Detail Page  │◄────────┤ Detail Page  │                  │
│  └──────┬───────┘         └──────┬───────┘                  │
│         │                        │                           │
├─────────┼────────────────────────┼───────────────────────────┤
│         │    API Routes          │                           │
│         ▼                        ▼                           │
│  ┌──────────────┐         ┌──────────────┐                  │
│  │ /api/        │         │ /api/        │                  │
│  │ applications │         │ users        │                  │
│  │ /[id]        │         │ /[id]        │                  │
│  └──────┬───────┘         └──────┬───────┘                  │
│         │                        │                           │
├─────────┼────────────────────────┼───────────────────────────┤
│         │    Supabase Client     │                           │
│         ▼                        ▼                           │
│  ┌─────────────────────────────────────┐                    │
│  │      Supabase PostgreSQL DB         │                    │
│  │  ┌──────────┐  ┌──────────────┐    │                    │
│  │  │  users   │  │ applications │    │                    │
│  │  └────┬─────┘  └──────┬───────┘    │                    │
│  │       │               │             │                    │
│  │       │        ┌──────┴────────┐   │                    │
│  │       │        │ property_     │   │                    │
│  │       │        │ details       │   │                    │
│  │       │        └───────────────┘   │                    │
│  │       │        ┌───────────────┐   │                    │
│  │       │        │  documents    │   │                    │
│  │       │        └───────────────┘   │                    │
│  │       │        ┌───────────────┐   │                    │
│  │       │        │    media      │   │                    │
│  │       │        └───────────────┘   │                    │
│  └─────────────────────────────────────┘                    │
└─────────────────────────────────────────────────────────────┘
```

### Component Structure

```
app/
├── applications/
│   ├── page.tsx (existing - list view)
│   └── [id]/
│       └── page.tsx (new - detail view)
├── users/
│   ├── page.tsx (existing - list view)
│   └── [id]/
│       └── page.tsx (new - detail view)
└── api/
    ├── applications/
    │   ├── route.ts (existing - list endpoint)
    │   └── [id]/
    │       └── route.ts (new - detail endpoint)
    └── users/
        ├── route.ts (existing - list endpoint)
        └── [id]/
            └── route.ts (new - detail endpoint)

components/
├── applications/
│   ├── applications-table.tsx (existing)
│   ├── application-modal.tsx (existing)
│   ├── application-detail-card.tsx (new)
│   ├── property-details-section.tsx (new)
│   ├── documents-section.tsx (new)
│   └── media-gallery.tsx (new)
└── users/
    ├── users-table.tsx (existing)
    ├── user-modal.tsx (existing)
    ├── user-detail-card.tsx (new)
    └── user-applications-list.tsx (new)
```

## Components and Interfaces

### API Routes

#### GET /api/applications/[id]

**Purpose:** Fetch a single application with all related data

**Request Parameters:**
- `id` (path parameter): UUID of the application

**Response Type:**
```typescript
{
  success: boolean
  data: ApplicationWithDetails | null
  error?: string
}
```

**Query Logic:**
- Fetch application by ID
- Join with users table for owner information
- Join with property_details table (one-to-one)
- Join with documents table (one-to-many)
- Join with media table (one-to-many)
- Return 404 if application not found
- Return 401 if not authenticated

#### GET /api/users/[id]

**Purpose:** Fetch a single user with their application history

**Request Parameters:**
- `id` (path parameter): UUID of the user

**Response Type:**
```typescript
{
  success: boolean
  data: {
    user: Database['public']['Tables']['users']['Row']
    applications: ApplicationWithDetails[]
    applicationCount: number
  } | null
  error?: string
}
```

**Query Logic:**
- Fetch user by ID
- Fetch all applications for that user with basic details
- Count total applications
- Return 404 if user not found
- Return 401 if not authenticated

### Page Components

#### app/applications/[id]/page.tsx

**Purpose:** Display comprehensive application details

**State Management:**
- `application`: ApplicationWithDetails | null
- `loading`: boolean
- `error`: string | null

**Data Flow:**
1. Extract application ID from URL params
2. Fetch application data from API on mount
3. Handle loading, error, and success states
4. Render detail sections conditionally based on data availability

**UI Sections:**
- Application header (property name, status badges)
- Owner information card
- Property details card
- Amenities display
- Documents section with download links
- Media gallery with image/video previews
- Action buttons (back to list, edit status)

#### app/users/[id]/page.tsx

**Purpose:** Display comprehensive user details and application history

**State Management:**
- `userData`: { user, applications, applicationCount } | null
- `loading`: boolean
- `error`: string | null

**Data Flow:**
1. Extract user ID from URL params
2. Fetch user data from API on mount
3. Handle loading, error, and success states
4. Render user info and applications list

**UI Sections:**
- User header (name, status badge)
- Contact information card
- Account details (role, join date, status)
- Applications list with summary cards
- Empty state if no applications

### UI Components

#### components/applications/application-detail-card.tsx

**Props:**
```typescript
interface ApplicationDetailCardProps {
  application: ApplicationWithDetails
}
```

**Responsibilities:**
- Display application basic information
- Show status and verification status with color-coded badges
- Display submission and review dates
- Show rejection reason or verification remarks if present

#### components/applications/property-details-section.tsx

**Props:**
```typescript
interface PropertyDetailsSectionProps {
  propertyDetails: ApplicationWithDetails['property_details']
}
```

**Responsibilities:**
- Display property specifications (size, floors, bedrooms, bathrooms)
- Show ownership type and expected capacity
- Display location address
- Render amenities as badges or chips
- Handle null/missing data gracefully

#### components/applications/documents-section.tsx

**Props:**
```typescript
interface DocumentsSectionProps {
  documents: ApplicationWithDetails['documents']
}
```

**Responsibilities:**
- Display document cards for each uploaded document
- Show document type, file name, and file size
- Provide download/view links
- Handle missing documents with placeholder cards
- Group documents by type (MyKad front/back, SIJIL)

#### components/applications/media-gallery.tsx

**Props:**
```typescript
interface MediaGalleryProps {
  media: ApplicationWithDetails['media']
}
```

**Responsibilities:**
- Display media in a responsive grid layout
- Show thumbnails for images and videos
- Provide lightbox/modal for full-size viewing
- Display video duration for video files
- Handle empty media state
- Support image lazy loading

#### components/users/user-detail-card.tsx

**Props:**
```typescript
interface UserDetailCardProps {
  user: Database['public']['Tables']['users']['Row']
}
```

**Responsibilities:**
- Display user personal information
- Show contact details (email, phone, IC number)
- Display address
- Show account status and role
- Display account creation date

#### components/users/user-applications-list.tsx

**Props:**
```typescript
interface UserApplicationsListProps {
  applications: ApplicationWithDetails[]
  userId: string
}
```

**Responsibilities:**
- Display applications in a list or grid format
- Show application summary (property name, type, status)
- Provide links to application detail pages
- Handle empty state when user has no applications
- Show application count

## Data Models

### ApplicationWithDetails (existing, from database.ts)

```typescript
interface ApplicationWithDetails {
  id: string
  user_id: string
  property_name: string
  property_type: PropertyType
  description: string | null
  status: ApplicationStatus
  verification_status: VerificationStatus
  submitted_at: string | null
  reviewed_at: string | null
  rejection_reason: string | null
  verification_remarks: string | null
  created_at: string
  updated_at: string
  user: {
    id: string
    full_name: string
    email: string
    phone_number: string
    ic_number: string
    address: string
  } | null
  property_details: {
    id: string
    size: number | null
    floors: number | null
    ownership_type: string | null
    bedrooms: number | null
    bathrooms: number | null
    amenities: string[]
    latitude: number | null
    longitude: number | null
    location_address: string | null
    expected_capacity: number | null
  } | null
  documents: Array<{
    id: string
    document_type: DocumentType
    file_url: string
    file_name: string
    file_size: number | null
  }>
  media: Array<{
    id: string
    media_type: MediaType
    file_url: string
    thumbnail_url: string | null
    file_size: number | null
    duration: number | null
  }>
}
```

### UserWithApplications (new type)

```typescript
interface UserWithApplications {
  user: Database['public']['Tables']['users']['Row']
  applications: ApplicationWithDetails[]
  applicationCount: number
}
```

## 
Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the requirements analysis, the following correctness properties have been identified for this feature:

### Property 1: Application list displays all required fields

*For any* set of applications returned by the API, the rendered applications table should contain property name, owner name, property type, status, and submission date for each application.

**Validates: Requirements 1.1**

### Property 2: Search filter matches property or owner name

*For any* search term and set of applications, all filtered results should contain the search term (case-insensitive) in either the property name or owner name field.

**Validates: Requirements 1.2**

### Property 3: Status filter returns only matching applications

*For any* selected status value and set of applications, all filtered results should have a status field that exactly matches the selected status.

**Validates: Requirements 1.3**

### Property 4: Verification status filter returns only matching applications

*For any* selected verification status value and set of applications, all filtered results should have a verification_status field that exactly matches the selected verification status.

**Validates: Requirements 1.4**

### Property 5: Application detail page displays all basic fields

*For any* application, the detail page should render the property name, property type, description, status, and verification status fields.

**Validates: Requirements 2.2**

### Property 6: Application detail page displays all user relationship fields

*For any* application with a non-null user relationship, the detail page should display the user's full name, email, phone number, IC number, and address.

**Validates: Requirements 2.3**

### Property 7: Application detail page displays all property details fields

*For any* application with non-null property details, the detail page should display size, floors, ownership type, bedrooms, bathrooms, location address, and expected capacity.

**Validates: Requirements 2.4**

### Property 8: All amenities are rendered

*For any* application with property details containing an amenities array, the number of rendered amenity badges should equal the length of the amenities array, and each amenity value should be present in the rendered output.

**Validates: Requirements 2.5**

### Property 9: All documents are rendered with links

*For any* application, the number of rendered document cards should equal the length of the documents array, and each document should have a download link.

**Validates: Requirements 2.6**

### Property 10: All media items are rendered

*For any* application, the number of rendered media items should equal the length of the media array, and each media item should be displayed with appropriate preview capabilities.

**Validates: Requirements 2.7**

### Property 11: Rejection reason and verification remarks are displayed when present

*For any* application where rejection_reason or verification_remarks fields are non-null, these fields should be visible in the rendered detail page.

**Validates: Requirements 2.9**

### Property 12: User list displays all required fields

*For any* set of users returned by the API, the rendered users table should contain full name, email, role, status, and join date for each user.

**Validates: Requirements 3.1**

### Property 13: User search filter matches multiple fields

*For any* search term and set of users, all filtered results should contain the search term (case-insensitive) in at least one of: full name, email, phone number, or IC number.

**Validates: Requirements 3.2**

### Property 14: User status filter returns only matching users

*For any* selected status value and set of users, all filtered results should have a status field that exactly matches the selected status.

**Validates: Requirements 3.3**

### Property 15: User detail page displays all user fields

*For any* user, the detail page should render full name, email, phone number, IC number, address, role, status, and account creation date.

**Validates: Requirements 4.2**

### Property 16: User detail page displays all user applications

*For any* user, the number of displayed applications on the user detail page should equal the user's application count from the API response.

**Validates: Requirements 4.3**

### Property 17: User applications display all required fields

*For any* application in a user's application list, the rendered application card should display property name, property type, status, verification status, and submission date.

**Validates: Requirements 4.4**

### Property 18: Loading indicators are shown during data fetch

*For any* component in a loading state, a loading indicator should be present in the rendered output.

**Validates: Requirements 5.4**

### Property 19: Focused elements have visible focus indicators

*For any* interactive element that receives focus, the element should have visible focus styling (CSS classes or inline styles indicating focus state).

**Validates: Requirements 6.4**

## Error Handling

### API Error Handling

**Network Errors:**
- Catch network failures in API client
- Display user-friendly error message: "Unable to connect. Please check your internet connection."
- Provide retry button to re-attempt the request
- Log error details to console for debugging

**Authentication Errors (401):**
- Detect 401 status codes in API responses
- Clear local authentication tokens
- Redirect user to /login page
- Display message: "Your session has expired. Please log in again."

**Server Errors (500):**
- Catch 5xx status codes
- Display error message: "Something went wrong on our end. Please try again."
- Provide retry button
- Log error details for debugging

**Not Found Errors (404):**
- Handle 404 responses for detail pages
- Display message: "The requested [application/user] could not be found."
- Provide button to return to list page

### Client-Side Error Handling

**Missing Data:**
- Check for null/undefined values before rendering
- Display "Not provided" or "Pending" placeholders for missing optional fields
- Show empty state messages for empty arrays (no documents, no media, no applications)

**Invalid Data:**
- Validate data types match TypeScript interfaces
- Handle unexpected data structures gracefully
- Log warnings for data inconsistencies

**Media Loading Errors:**
- Use onError handlers for image and video elements
- Display fallback placeholder images when media fails to load
- Show file name and size even if preview unavailable

### Error State UI

**Error Boundaries:**
- Implement React error boundaries for component-level error catching
- Display fallback UI when component crashes
- Provide "Go back" or "Refresh" options

**Toast Notifications:**
- Use existing toast/notification system for transient errors
- Display success messages for successful operations
- Auto-dismiss after appropriate duration

## Testing Strategy

### Unit Testing

The implementation will include unit tests for critical functionality:

**Component Tests:**
- Test that detail page components render correctly with valid data
- Test that components handle null/missing data gracefully
- Test that filter functions correctly filter data arrays
- Test that search functions match expected fields
- Test that navigation functions are called with correct parameters

**API Route Tests:**
- Test that API routes return correct data structure
- Test that API routes handle authentication properly
- Test that API routes return appropriate error codes
- Test that Supabase queries include all necessary joins

**Utility Function Tests:**
- Test data transformation functions
- Test formatting functions (dates, file sizes, etc.)
- Test validation functions

### Property-Based Testing

Property-based tests will verify universal properties across all inputs using **fast-check** (JavaScript/TypeScript property testing library). Each property-based test will run a minimum of 100 iterations with randomly generated data.

**Configuration:**
- Library: fast-check (npm package)
- Minimum iterations per test: 100
- Test file naming: `*.property.test.ts`

**Property Test Implementation:**

Each property-based test must:
1. Be tagged with a comment referencing the design document property
2. Use the format: `**Feature: enhanced-application-user-details, Property {number}: {property_text}**`
3. Generate random test data using fast-check arbitraries
4. Assert the property holds for all generated inputs

**Example Property Test Structure:**
```typescript
/**
 * Feature: enhanced-application-user-details, Property 2: Search filter matches property or owner name
 * Validates: Requirements 1.2
 */
test('search filter returns only matching applications', () => {
  fc.assert(
    fc.property(
      fc.array(applicationArbitrary),
      fc.string(),
      (applications, searchTerm) => {
        const filtered = filterApplications(applications, searchTerm)
        return filtered.every(app => 
          app.property_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          app.user.full_name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      }
    ),
    { numRuns: 100 }
  )
})
```

**Property Tests to Implement:**
- Property 2: Search filter correctness (applications)
- Property 3: Status filter correctness (applications)
- Property 4: Verification status filter correctness (applications)
- Property 8: Amenities rendering completeness
- Property 9: Documents rendering completeness
- Property 10: Media rendering completeness
- Property 13: User search filter correctness
- Property 14: User status filter correctness
- Property 16: User applications count consistency

### Integration Testing

**End-to-End Flows:**
- Test complete user journey from list page to detail page
- Test navigation between related pages (user → application)
- Test filter and search interactions
- Test error recovery flows

**API Integration:**
- Test that frontend correctly consumes API responses
- Test that API responses match TypeScript interfaces
- Test pagination and data loading

### Manual Testing Checklist

**Responsive Design:**
- Verify layout on mobile (320px - 767px)
- Verify layout on tablet (768px - 1023px)
- Verify layout on desktop (1024px+)

**Accessibility:**
- Test keyboard navigation
- Verify focus indicators
- Test with screen reader
- Check color contrast ratios

**Browser Compatibility:**
- Test on Chrome, Firefox, Safari, Edge
- Verify consistent behavior across browsers

## Implementation Notes

### Performance Considerations

**Data Fetching:**
- Use Supabase's select with joins to minimize round trips
- Implement proper loading states to improve perceived performance
- Consider implementing data caching for frequently accessed records

**Image Optimization:**
- Use Next.js Image component for automatic optimization
- Implement lazy loading for media galleries
- Generate and use thumbnails for large images

**Code Splitting:**
- Leverage Next.js automatic code splitting
- Lazy load heavy components (media gallery, document viewers)

### Security Considerations

**Authentication:**
- Verify authentication on every API route
- Check admin role permissions before allowing access
- Use Supabase RLS policies as defense in depth

**Data Access:**
- Rely on Supabase RLS policies to enforce data access rules
- Never expose sensitive data in client-side code
- Validate all user inputs on the server side

**File Access:**
- Use Supabase signed URLs for private documents
- Implement proper CORS policies for media files
- Validate file types and sizes

### Accessibility Requirements

**WCAG 2.1 Level AA Compliance:**
- Provide alt text for all images
- Ensure sufficient color contrast (4.5:1 for normal text)
- Support keyboard navigation for all interactive elements
- Provide focus indicators for all focusable elements
- Use semantic HTML elements
- Provide ARIA labels where necessary

**Screen Reader Support:**
- Use proper heading hierarchy
- Provide descriptive link text
- Announce dynamic content changes
- Label form inputs properly

### Browser Support

**Target Browsers:**
- Chrome/Edge (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Mobile Safari (iOS 14+)
- Chrome Mobile (Android 10+)

### Deployment Considerations

**Environment Variables:**
- Ensure Supabase credentials are properly configured
- Verify API URLs for production environment

**Database Migrations:**
- No new migrations required (using existing schema)
- Verify RLS policies allow admin access to all tables

**Monitoring:**
- Log API errors for debugging
- Monitor page load times
- Track user navigation patterns

