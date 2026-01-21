# Requirements Document

## Introduction

The Supabase Admin Integration project transforms the MOTAC Homestay SIJIL Admin Dashboard from using mock data (dummyjson.com) to a production-ready system powered by Supabase. This Next.js application will integrate Supabase Authentication (email/password), Supabase Database (PostgreSQL), and Supabase Storage for managing homestay applications submitted through the mobile app. The admin dashboard enables MOTAC administrators and moderators to review applications, manage users, update application statuses, generate reports, and download data in CSV format.

## Glossary

- **Admin Dashboard**: The Next.js web application for MOTAC staff to manage homestay applications
- **Supabase**: Backend-as-a-Service platform providing authentication, database, and storage
- **Administrator**: MOTAC staff member with full access to review and manage applications
- **Moderator**: MOTAC staff member with limited access to review applications
- **Application**: A homestay property registration submission from the mobile app
- **User**: A homeowner who submitted an application through the mobile app
- **Admin User**: A staff member who uses the admin dashboard
- **RLS**: Row Level Security policies in Supabase for data access control
- **Application Status**: State of an application (DRAFT, IN_PROGRESS, PENDING_REVIEW, VERIFIED, APPROVED, REJECTED)
- **Verification Status**: State of document verification (PENDING, VERIFIED, REJECTED)
- **Storage Bucket**: Supabase storage container for uploaded files (documents, images, videos)
- **CSV Export**: Downloadable comma-separated values file for reports

## Requirements

### Requirement 1: Supabase Authentication Integration

**User Story:** As an administrator, I want to authenticate using my email and password through Supabase, so that I can securely access the admin dashboard.

#### Acceptance Criteria

1. WHEN the Admin Dashboard loads, THE System SHALL check for existing Supabase session tokens
2. WHEN an Admin User enters valid email and password credentials, THE System SHALL authenticate via Supabase Auth and create a session
3. WHEN authentication succeeds, THE System SHALL store the session token and redirect to the dashboard
4. WHEN authentication fails, THE System SHALL display an error message indicating invalid credentials
5. WHEN an Admin User logs out, THE System SHALL clear the Supabase session and redirect to the login page
6. WHEN a session token expires, THE System SHALL automatically refresh the token using Supabase refresh token mechanism
7. WHEN token refresh fails, THE System SHALL redirect the Admin User to the login page

### Requirement 2: Database Schema and Tables Creation

**User Story:** As a developer, I want to create Supabase database tables that match the mobile app data model, so that applications and users can be stored and queried efficiently.

#### Acceptance Criteria

1. WHEN the database is initialized, THE System SHALL create a users table with columns for id, full_name, email, phone_number, ic_number, address, role, status, created_at, updated_at
2. WHEN the database is initialized, THE System SHALL create an applications table with columns for id, user_id, property_name, property_type, description, status, verification_status, submitted_at, reviewed_at, rejection_reason, created_at, updated_at
3. WHEN the database is initialized, THE System SHALL create a property_details table with columns for application_id, size, floors, ownership_type, bedrooms, bathrooms, amenities, latitude, longitude, location_address
4. WHEN the database is initialized, THE System SHALL create a documents table with columns for id, application_id, document_type, file_url, file_name, file_size, uploaded_at
5. WHEN the database is initialized, THE System SHALL create a media table with columns for id, application_id, media_type, file_url, thumbnail_url, file_size, duration, uploaded_at
6. WHEN the database is initialized, THE System SHALL create an admin_users table with columns for id, email, name, role, status, created_at, last_login
7. WHEN the database is initialized, THE System SHALL create foreign key relationships between tables to maintain referential integrity

### Requirement 3: Row Level Security Policies

**User Story:** As a system architect, I want Row Level Security policies configured in Supabase, so that data access is controlled based on user roles and authentication status.

#### Acceptance Criteria

1. WHEN RLS is enabled on the users table, THE System SHALL allow authenticated admin users to read all user records
2. WHEN RLS is enabled on the applications table, THE System SHALL allow authenticated admin users to read and update all application records
3. WHEN RLS is enabled on the property_details table, THE System SHALL allow authenticated admin users to read all property detail records
4. WHEN RLS is enabled on the documents table, THE System SHALL allow authenticated admin users to read all document records
5. WHEN RLS is enabled on the media table, THE System SHALL allow authenticated admin users to read all media records
6. WHEN RLS is enabled on the admin_users table, THE System SHALL allow authenticated admin users to read their own record and administrators to read all records

### Requirement 4: Supabase Storage Configuration

**User Story:** As a developer, I want to configure Supabase Storage buckets for uploaded files, so that documents, images, and videos from applications can be stored securely.

#### Acceptance Criteria

1. WHEN storage is initialized, THE System SHALL create a documents bucket for MyKAD and SIJIL files
2. WHEN storage is initialized, THE System SHALL create an images bucket for property photos
3. WHEN storage is initialized, THE System SHALL create a videos bucket for property videos
4. WHEN storage buckets are created, THE System SHALL configure public read access for authenticated users
5. WHEN storage buckets are created, THE System SHALL set file size limits (10MB for images, 100MB for videos, 10MB for documents)
6. WHEN storage buckets are created, THE System SHALL configure allowed MIME types (JPEG, PNG for images; MP4, MOV for videos; PDF, JPEG, PNG for documents)

### Requirement 5: Applications Listing API

**User Story:** As an administrator, I want to retrieve a paginated list of applications from Supabase, so that I can view and manage homestay submissions.

#### Acceptance Criteria

1. WHEN the applications page loads, THE System SHALL query the applications table with pagination parameters
2. WHEN querying applications, THE System SHALL join with users table to include owner information
3. WHEN querying applications, THE System SHALL support filtering by status (DRAFT, IN_PROGRESS, PENDING_REVIEW, APPROVED, REJECTED)
4. WHEN querying applications, THE System SHALL support filtering by verification status (PENDING, VERIFIED, REJECTED)
5. WHEN querying applications, THE System SHALL support search by property name, user name, or IC number
6. WHEN querying applications, THE System SHALL support sorting by submitted date, property name, or status
7. WHEN the query completes, THE System SHALL return application records with user details, property summary, and document URLs

### Requirement 6: Application Detail Retrieval

**User Story:** As an administrator, I want to view complete details of a single application, so that I can review all information before making approval decisions.

#### Acceptance Criteria

1. WHEN an Admin User selects an application, THE System SHALL query the application record by ID
2. WHEN retrieving application details, THE System SHALL join with users table to get owner information
3. WHEN retrieving application details, THE System SHALL join with property_details table to get property information
4. WHEN retrieving application details, THE System SHALL join with documents table to get uploaded document URLs
5. WHEN retrieving application details, THE System SHALL join with media table to get image and video URLs
6. WHEN the query completes, THE System SHALL return a complete application object with all related data

### Requirement 7: Application Status Update

**User Story:** As an administrator, I want to update the status of applications in Supabase, so that I can approve, reject, or request changes to homestay submissions.

#### Acceptance Criteria

1. WHEN an Admin User approves an application, THE System SHALL update the status field to APPROVED and set reviewed_at timestamp
2. WHEN an Admin User rejects an application, THE System SHALL update the status field to REJECTED, set reviewed_at timestamp, and store rejection_reason
3. WHEN an Admin User updates verification status, THE System SHALL update the verification_status field to VERIFIED or REJECTED
4. WHEN status is updated, THE System SHALL validate that the transition is valid according to the status workflow
5. WHEN status update completes, THE System SHALL return the updated application record

### Requirement 8: Users Listing API

**User Story:** As an administrator, I want to retrieve a list of registered users from Supabase, so that I can manage homeowner accounts.

#### Acceptance Criteria

1. WHEN the users page loads, THE System SHALL query the users table with pagination parameters
2. WHEN querying users, THE System SHALL support filtering by status (active, inactive, suspended)
3. WHEN querying users, THE System SHALL support search by name, email, phone number, or IC number
4. WHEN querying users, THE System SHALL support sorting by registration date or name
5. WHEN the query completes, THE System SHALL return user records with application count for each user

### Requirement 9: Dashboard Statistics API

**User Story:** As an administrator, I want to view dashboard statistics from Supabase, so that I can monitor application volumes and statuses at a glance.

#### Acceptance Criteria

1. WHEN the dashboard loads, THE System SHALL query total count of applications grouped by status
2. WHEN the dashboard loads, THE System SHALL query total count of users grouped by status
3. WHEN the dashboard loads, THE System SHALL query count of applications submitted in the last 30 days
4. WHEN the dashboard loads, THE System SHALL query count of pending review applications
5. WHEN the dashboard loads, THE System SHALL query count of approved applications in the last 30 days
6. WHEN queries complete, THE System SHALL return aggregated statistics for dashboard display

### Requirement 10: Reports Generation and CSV Export

**User Story:** As an administrator, I want to generate reports and download them as CSV files, so that I can analyze application data offline.

#### Acceptance Criteria

1. WHEN an Admin User requests an applications report, THE System SHALL query all applications with specified filters
2. WHEN an Admin User requests a users report, THE System SHALL query all users with specified filters
3. WHEN report data is retrieved, THE System SHALL format the data as CSV with appropriate headers
4. WHEN CSV is generated, THE System SHALL include all relevant fields (application details, user info, property details, status, dates)
5. WHEN CSV download is triggered, THE System SHALL send the file with appropriate content-type headers and filename
6. WHEN generating reports, THE System SHALL support date range filtering for submitted_at and reviewed_at fields

### Requirement 11: File Upload to Supabase Storage

**User Story:** As a developer, I want to implement file upload functionality to Supabase Storage, so that documents and media from the mobile app can be stored.

#### Acceptance Criteria

1. WHEN a file is uploaded, THE System SHALL validate file type against allowed MIME types
2. WHEN a file is uploaded, THE System SHALL validate file size against bucket limits
3. WHEN validation passes, THE System SHALL upload the file to the appropriate Supabase Storage bucket
4. WHEN upload completes, THE System SHALL return the public URL of the uploaded file
5. WHEN upload fails, THE System SHALL return an error message with failure reason

### Requirement 12: Supabase Client Configuration

**User Story:** As a developer, I want to configure the Supabase client with environment variables, so that the application can connect to the correct Supabase project.

#### Acceptance Criteria

1. WHEN the application initializes, THE System SHALL read NEXT_PUBLIC_SUPABASE_URL from environment variables
2. WHEN the application initializes, THE System SHALL read NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY from environment variables
3. WHEN the Supabase client is created, THE System SHALL use the URL and anon key to initialize the client
4. WHEN the Supabase client is created, THE System SHALL configure automatic session refresh
5. WHEN the Supabase client is created, THE System SHALL configure authentication persistence using cookies

### Requirement 13: Error Handling and Validation

**User Story:** As an administrator, I want clear error messages when API operations fail, so that I can understand and resolve issues.

#### Acceptance Criteria

1. WHEN a database query fails, THE System SHALL return an error response with a descriptive message
2. WHEN authentication fails, THE System SHALL return an error indicating invalid credentials or session expiration
3. WHEN file upload fails, THE System SHALL return an error indicating the specific validation or upload failure
4. WHEN a status update violates business rules, THE System SHALL return an error indicating the invalid transition
5. WHEN network connectivity is lost, THE System SHALL display a user-friendly error message

### Requirement 14: API Route Migration

**User Story:** As a developer, I want to replace existing dummyjson API routes with Supabase-backed routes, so that the admin dashboard uses real data.

#### Acceptance Criteria

1. WHEN the login API route is called, THE System SHALL use Supabase Auth instead of dummyjson
2. WHEN application listing API routes are called, THE System SHALL query Supabase database instead of returning mock data
3. WHEN user listing API routes are called, THE System SHALL query Supabase database instead of returning mock data
4. WHEN status update API routes are called, THE System SHALL update Supabase database instead of simulating updates
5. WHEN report API routes are called, THE System SHALL query Supabase database and generate real CSV exports

### Requirement 15: Type Safety and Schema Validation

**User Story:** As a developer, I want TypeScript types that match the Supabase schema, so that database operations are type-safe.

#### Acceptance Criteria

1. WHEN database types are generated, THE System SHALL create TypeScript interfaces matching all Supabase tables
2. WHEN database types are generated, THE System SHALL include enum types for status fields
3. WHEN database types are generated, THE System SHALL include relationship types for joined queries
4. WHEN API functions are written, THE System SHALL use generated types for query results and parameters
5. WHEN types are updated, THE System SHALL ensure no TypeScript compilation errors exist
