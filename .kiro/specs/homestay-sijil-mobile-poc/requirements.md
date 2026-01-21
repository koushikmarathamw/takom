# Requirements Document

## Introduction

The Homestay SIJIL Mobile POC is a mobile-first proof-of-concept application that enables Malaysian homeowners to register their properties for MOTAC's (Ministry of Tourism, Arts and Culture) Homestay SIJIL certification. This React Native application built with Expo provides a complete registration workflow including authentication, property details collection, identity verification, media uploads, and application submission with review status tracking. The POC uses mocked APIs to simulate backend interactions while maintaining a production-ready architecture that can be easily integrated with real services.

## Glossary

- **Application**: The mobile application built with React Native and Expo
- **User**: A Malaysian homeowner registering their property for SIJIL certification
- **MOTAC**: Ministry of Tourism, Arts and Culture Malaysia
- **SIJIL**: Official homestay certification document issued by MOTAC
- **MyKAD**: Malaysian national identity card
- **Listing**: A property registration submission created by a User
- **Draft**: A partially completed Listing that has been saved but not submitted
- **SecureStore**: Expo's encrypted storage mechanism for sensitive data
- **OTP**: One-time password for authentication
- **Verification Status**: The state of document verification (PENDING, VERIFIED, REJECTED)
- **Application Status**: The overall state of a Listing (DRAFT, IN_PROGRESS, PENDING_REVIEW, VERIFIED, APPROVED, REJECTED)
- **Media**: Images and videos uploaded by the User for their property
- **Mock API**: Simulated API responses using setTimeout and dummy data

## Requirements

### Requirement 1: User Authentication

**User Story:** As a homeowner, I want to authenticate using my mobile number, so that I can securely access the application and register my property.

#### Acceptance Criteria

1. WHEN the Application starts, THE Application SHALL check SecureStore for existing authentication tokens
2. WHEN a User enters a valid mobile number and requests OTP, THE Application SHALL display a 6-digit OTP input screen
3. WHEN a User enters a valid OTP within the timeout period, THE Application SHALL authenticate the User and navigate to the dashboard
4. WHEN the OTP countdown timer expires, THE Application SHALL enable a resend OTP button
5. WHEN a User completes account setup with required fields, THE Application SHALL store the User profile and authentication tokens in SecureStore

### Requirement 2: Application State Persistence

**User Story:** As a homeowner, I want my application progress to be saved automatically, so that I can continue my registration later without losing data.

#### Acceptance Criteria

1. WHEN a User saves a Draft, THE Application SHALL persist all entered data to local storage
2. WHEN a User returns to the Application with valid tokens, THE Application SHALL restore the User's Listing state and Application Status
3. WHEN a User navigates between screens, THE Application SHALL maintain form data without loss
4. WHEN a User logs out, THE Application SHALL clear all authentication tokens from SecureStore
5. WHEN the Application crashes or is force-closed, THE Application SHALL preserve the last saved Draft state

### Requirement 3: Owner and Property Basic Details Collection

**User Story:** As a homeowner, I want to enter my personal details and basic property information, so that MOTAC can identify me and my property.

#### Acceptance Criteria

1. WHEN a User submits the owner details form, THE Application SHALL validate all required fields (full name, IC number, phone, email, address)
2. WHEN a User enters an IC number, THE Application SHALL validate the format matches Malaysian IC format
3. WHEN a User submits the property summary form, THE Application SHALL validate required fields (property name, type, description, capacity)
4. WHEN a User saves basic details, THE Application SHALL update the Application Status to IN_PROGRESS
5. WHEN validation fails on any field, THE Application SHALL display specific error messages for each invalid field

### Requirement 4: Identity and SIJIL Document Verification

**User Story:** As a homeowner, I want to upload my MyKAD and SIJIL documents using my camera or gallery, so that MOTAC can verify my identity and property certification eligibility.

#### Acceptance Criteria

1. WHEN a User accesses MyKAD front upload screen, THE Application SHALL display options to capture from camera or select from gallery
2. WHEN a User selects camera option, THE Application SHALL request camera permissions and open the device camera
3. WHEN a User selects gallery option, THE Application SHALL request media library permissions and open the image picker
4. WHEN a User captures or selects MyKAD front image, THE Application SHALL navigate to a preview screen displaying the captured image
5. WHEN a User is on the preview screen, THE Application SHALL provide options to retake, replace, or confirm the image
6. WHEN a User confirms MyKAD front image, THE Application SHALL navigate to MyKAD back upload screen
7. WHEN a User captures or selects MyKAD back image, THE Application SHALL navigate to a preview screen displaying the captured image
8. WHEN a User confirms MyKAD back image, THE Application SHALL navigate to SIJIL document upload screen
9. WHEN a User uploads MyKAD images, THE Application SHALL accept JPEG and PNG formats
10. WHEN a User uploads a SIJIL document, THE Application SHALL accept PDF and image formats
11. WHEN document upload begins, THE Application SHALL display upload progress from 0 to 100 percent
12. WHEN all documents are uploaded, THE Application SHALL update Verification Status and navigate to the next section
13. WHEN Verification Status is REJECTED, THE Application SHALL display rejection reason and enable re-upload
14. WHEN camera or gallery permissions are denied, THE Application SHALL display an error message with instructions to enable permissions

### Requirement 5: Property Details and Location

**User Story:** As a homeowner, I want to provide detailed property information and location, so that potential guests can understand my property offerings.

#### Acceptance Criteria

1. WHEN a User submits property information, THE Application SHALL validate required fields (size, type, floors, ownership)
2. WHEN a User accesses the map screen, THE Application SHALL display a draggable pin for location selection
3. WHEN a User moves the map pin, THE Application SHALL capture and store latitude and longitude coordinates
4. WHEN a User selects amenities, THE Application SHALL allow multiple selections from the checklist
5. WHEN a User enters room details, THE Application SHALL validate that bedroom count and bathroom count are positive integers

### Requirement 6: Media Upload Management

**User Story:** As a homeowner, I want to upload photos and videos of my property, so that I can showcase my homestay to MOTAC and potential guests.

#### Acceptance Criteria

1. WHEN a User selects images, THE Application SHALL allow selection of up to 10 images
2. WHEN a User uploads images, THE Application SHALL accept JPEG and PNG formats
3. WHEN a User selects a video, THE Application SHALL display video resolution and duration
4. WHEN media upload begins, THE Application SHALL display individual progress bars for each file
5. WHEN a User cancels an upload, THE Application SHALL stop the upload process and remove the incomplete file
6. WHEN video processing begins, THE Application SHALL display processing status (PROCESSING, COMPLETED, FAILED)
7. WHEN a User views the media gallery, THE Application SHALL display all uploaded images and videos with edit and remove options

### Requirement 7: Application Submission and Review

**User Story:** As a homeowner, I want to review and submit my complete application, so that MOTAC can evaluate my homestay for SIJIL certification.

#### Acceptance Criteria

1. WHEN a User accesses the review screen, THE Application SHALL display all entered data (owner details, property info, verification documents, media)
2. WHEN a User submits the application, THE Application SHALL validate that all required sections are complete
3. WHEN submission completes successfully, THE Application SHALL update Application Status to PENDING_REVIEW
4. WHEN submission completes successfully, THE Application SHALL display a success screen with confirmation animation
5. WHEN Application Status is PENDING_REVIEW, THE Application SHALL display a pending review message on the dashboard

### Requirement 8: Post-Submission Status Management

**User Story:** As a homeowner, I want to view my application status after submission, so that I know whether my homestay has been approved or requires changes.

#### Acceptance Criteria

1. WHEN Application Status is PENDING_REVIEW, THE Application SHALL display a pending review screen with status message
2. WHEN Application Status is APPROVED, THE Application SHALL display an approval screen with success message
3. WHEN Application Status is REJECTED, THE Application SHALL display rejection remarks and a resubmit button
4. WHEN a User clicks resubmit on a rejected application, THE Application SHALL navigate to the first section requiring changes
5. WHEN Application Status changes, THE Application SHALL update the dashboard status badge accordingly

### Requirement 9: Navigation and User Flow

**User Story:** As a homeowner, I want intuitive navigation through the registration process, so that I can complete my application efficiently.

#### Acceptance Criteria

1. WHEN a User completes authentication, THE Application SHALL navigate to the home dashboard
2. WHEN a User completes a form section, THE Application SHALL navigate to the next logical section in the workflow
3. WHEN a User taps the back button, THE Application SHALL preserve entered form data
4. WHEN a User accesses the dashboard, THE Application SHALL display shortcuts to continue application and view status
5. WHEN a User navigates to settings, THE Application SHALL provide access to profile, help, and logout options

### Requirement 10: Mock API Layer

**User Story:** As a developer, I want a mock API layer that simulates backend responses, so that the POC can demonstrate full functionality without requiring a real backend.

#### Acceptance Criteria

1. WHEN any API call is made, THE Application SHALL use the mock API layer with simulated delays
2. WHEN authentication API is called, THE Application SHALL return mock tokens and user data after a delay
3. WHEN document upload API is called, THE Application SHALL simulate upload progress and return success or failure
4. WHEN listing submission API is called, THE Application SHALL return a mock submission confirmation
5. WHEN status check API is called, THE Application SHALL return mock Application Status values

### Requirement 11: Form Validation and Error Handling

**User Story:** As a homeowner, I want clear validation and error messages, so that I can correct mistakes and complete my application successfully.

#### Acceptance Criteria

1. WHEN a User submits a form with empty required fields, THE Application SHALL display field-specific error messages
2. WHEN a User enters invalid data format, THE Application SHALL display format requirements
3. WHEN an API call fails, THE Application SHALL display a user-friendly error message
4. WHEN network connectivity is lost, THE Application SHALL display a connectivity error message
5. WHEN a User corrects validation errors, THE Application SHALL clear error messages for corrected fields

### Requirement 12: User Profile and Settings

**User Story:** As a homeowner, I want to manage my profile and application settings, so that I can update my information and control my account.

#### Acceptance Criteria

1. WHEN a User accesses the profile screen, THE Application SHALL display current user information with edit options
2. WHEN a User updates profile information, THE Application SHALL validate and save changes
3. WHEN a User accesses help, THE Application SHALL display FAQ content
4. WHEN a User initiates logout, THE Application SHALL clear SecureStore tokens and navigate to the splash screen
5. WHEN a User changes their phone number, THE Application SHALL require OTP verification for the new number
