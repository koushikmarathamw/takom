# Requirements Document

## Introduction

This specification defines the requirements for enhancing the existing application and user listing pages in the Homestay SIJIL admin dashboard. The enhancement focuses on implementing comprehensive detail pages that display all related data through foreign key relationships, including property details, documents, media, and amenities. The system will provide admin users with complete visibility into application submissions and user profiles.

## Glossary

- **Admin Dashboard**: The web-based administrative interface for managing homestay applications
- **Application**: A homestay registration submission by a user containing property information, documents, and media
- **Property Details**: Extended information about a homestay property including size, amenities, location, and capacity
- **Documents**: Required legal documents (MyKad front/back, SIJIL certificate) uploaded by users
- **Media**: Images and videos of the homestay property
- **Amenities**: Property features stored as a JSON array (e.g., WiFi, parking, air conditioning)
- **Foreign Key Relationship**: Database constraint linking related records across tables
- **Detail Page**: A comprehensive view displaying all information about a single application or user
- **RLS (Row Level Security)**: Supabase security policies controlling data access

## Requirements

### Requirement 1

**User Story:** As an admin user, I want to view a comprehensive list of all applications with filtering and search capabilities, so that I can efficiently manage and review homestay submissions.

#### Acceptance Criteria

1. WHEN an admin user navigates to the applications page, THE Admin Dashboard SHALL display a paginated table of all applications with property name, owner name, property type, status, and submission date
2. WHEN an admin user enters text in the search field, THE Admin Dashboard SHALL filter applications by property name or owner name in real-time
3. WHEN an admin user selects a status filter, THE Admin Dashboard SHALL display only applications matching that status
4. WHEN an admin user selects a verification status filter, THE Admin Dashboard SHALL display only applications matching that verification status
5. WHEN the applications list is empty or no results match filters, THE Admin Dashboard SHALL display an appropriate empty state message

### Requirement 2

**User Story:** As an admin user, I want to view complete details of a specific application including all related data, so that I can make informed decisions about approval or rejection.

#### Acceptance Criteria

1. WHEN an admin user clicks on an application in the list, THE Admin Dashboard SHALL navigate to a detail page displaying all application information
2. WHEN the application detail page loads, THE Admin Dashboard SHALL display the property name, type, description, status, and verification status
3. WHEN the application detail page loads, THE Admin Dashboard SHALL display the owner's full name, email, phone number, IC number, and address from the foreign key relationship
4. WHEN the application detail page loads, THE Admin Dashboard SHALL display property details including size, floors, ownership type, bedrooms, bathrooms, location address, and expected capacity from the foreign key relationship
5. WHEN the application detail page loads, THE Admin Dashboard SHALL display all amenities from the property details amenities array as readable tags or badges
6. WHEN the application detail page loads, THE Admin Dashboard SHALL display all uploaded documents (MyKad front, MyKad back, SIJIL) with download links from the foreign key relationship
7. WHEN the application detail page loads, THE Admin Dashboard SHALL display all uploaded media (images and videos) with thumbnails and preview capabilities from the foreign key relationship
8. WHEN property details, documents, or media are missing, THE Admin Dashboard SHALL display appropriate "not provided" or "pending" indicators
9. WHEN the application has a rejection reason or verification remarks, THE Admin Dashboard SHALL display these fields prominently

### Requirement 3

**User Story:** As an admin user, I want to view a comprehensive list of all users with filtering and search capabilities, so that I can manage user accounts effectively.

#### Acceptance Criteria

1. WHEN an admin user navigates to the users page, THE Admin Dashboard SHALL display a paginated table of all users with full name, email, role, status, and join date
2. WHEN an admin user enters text in the search field, THE Admin Dashboard SHALL filter users by full name, email, phone number, or IC number in real-time
3. WHEN an admin user selects a status filter, THE Admin Dashboard SHALL display only users matching that status
4. WHEN the users list is empty or no results match filters, THE Admin Dashboard SHALL display an appropriate empty state message

### Requirement 4

**User Story:** As an admin user, I want to view complete details of a specific user including their application history, so that I can understand their engagement with the platform.

#### Acceptance Criteria

1. WHEN an admin user clicks on a user in the list, THE Admin Dashboard SHALL navigate to a detail page displaying all user information
2. WHEN the user detail page loads, THE Admin Dashboard SHALL display the user's full name, email, phone number, IC number, address, role, status, and account creation date
3. WHEN the user detail page loads, THE Admin Dashboard SHALL display a list of all applications submitted by that user through the foreign key relationship
4. WHEN displaying the user's applications, THE Admin Dashboard SHALL show each application's property name, type, status, verification status, and submission date
5. WHEN the user has no applications, THE Admin Dashboard SHALL display an appropriate "no applications" message
6. WHEN an admin user clicks on an application in the user's application list, THE Admin Dashboard SHALL navigate to that application's detail page

### Requirement 5

**User Story:** As an admin user, I want the system to handle API errors gracefully, so that I receive clear feedback when data cannot be loaded.

#### Acceptance Criteria

1. WHEN an API request fails due to network issues, THE Admin Dashboard SHALL display an error message indicating the connection problem
2. WHEN an API request fails due to authentication issues, THE Admin Dashboard SHALL redirect the user to the login page
3. WHEN an API request fails due to server errors, THE Admin Dashboard SHALL display an error message with retry options
4. WHEN data is loading, THE Admin Dashboard SHALL display loading indicators to provide visual feedback
5. WHEN an API request returns no data, THE Admin Dashboard SHALL distinguish between empty results and error states

### Requirement 6

**User Story:** As an admin user, I want the interface to be responsive and accessible, so that I can use the dashboard on different devices and screen sizes.

#### Acceptance Criteria

1. WHEN the dashboard is viewed on mobile devices, THE Admin Dashboard SHALL adapt the layout to display information in a mobile-friendly format
2. WHEN the dashboard is viewed on tablet devices, THE Admin Dashboard SHALL optimize the layout for medium-sized screens
3. WHEN the dashboard is viewed on desktop devices, THE Admin Dashboard SHALL utilize the full screen width for optimal information density
4. WHEN interactive elements receive focus, THE Admin Dashboard SHALL provide visible focus indicators for keyboard navigation
5. WHEN images or media fail to load, THE Admin Dashboard SHALL display appropriate fallback content

### Requirement 7

**User Story:** As a developer, I want the codebase to be clean and maintainable, so that future enhancements can be implemented efficiently.

#### Acceptance Criteria

1. WHEN implementing new components, THE Admin Dashboard SHALL follow consistent naming conventions and file organization patterns
2. WHEN implementing API routes, THE Admin Dashboard SHALL use proper TypeScript types from the database schema
3. WHEN implementing UI components, THE Admin Dashboard SHALL reuse existing UI components from the component library
4. WHEN implementing data fetching, THE Admin Dashboard SHALL use the existing API client utilities
5. WHEN implementing error handling, THE Admin Dashboard SHALL use consistent error handling patterns across all components
