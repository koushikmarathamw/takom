# Implementation Plan

- [x] 1. Initialize Expo project and configure dependencies
  - Create new Expo project with TypeScript template
  - Install required dependencies: React Navigation, Zustand, React Hook Form, Axios, Expo modules
  - Configure TypeScript with strict mode settings
  - Set up project directory structure according to design
  - _Requirements: All_

- [x] 2. Set up type definitions and interfaces
  - Create core type definitions for User, AuthTokens, AuthState
  - Define Listing types: ApplicationStatus, VerificationStatus, PropertyType
  - Create interfaces for OwnerDetails, PropertySummary, PropertyDetails, Location
  - Define VerificationDocuments and MediaItem interfaces
  - Create API service interface types (AuthAPI, ListingAPI, MediaAPI)
  - Define Zustand store interface types
  - _Requirements: All_

- [x] 3. Implement mock data and API layer
  - Create mock data files for users, listings, and API responses
  - Implement mock AuthAPI with simulated delays (requestOTP, verifyOTP, setupAccount, logout)
  - Implement mock ListingAPI (createListing, saveDraft, getListing, submitListing, getListingStatus)
  - Implement mock MediaAPI (uploadImage, uploadVideo, deleteMedia, getVideoProcessingStatus)
  - Add random delay generation (500-2000ms) for all mock API calls
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 3.1 Write property test for mock API delay bounds
  - **Property 14: Mock API delay bounds**
  - **Validates: Requirements 10.1**

- [x] 4. Create Zustand stores for state management
  - Implement auth store with login, logout, updateUser, loadAuthState actions
  - Implement listing store with all CRUD operations for listing data
  - Add AsyncStorage persistence for both stores
  - Implement store hydration on app startup
  - _Requirements: 2.1, 2.2, 2.3, 2.5_

- [x] 4.1 Write property test for authentication token round-trip persistence
  - **Property 1: Authentication token round-trip persistence**
  - **Validates: Requirements 1.5, 2.2**

- [x] 4.2 Write property test for draft state round-trip after app restart
  - **Property 3: Draft state round-trip after app restart**
  - **Validates: Requirements 2.1, 2.5**

- [x] 4.3 Write property test for logout complete cleanup
  - **Property 12: Logout complete cleanup**
  - **Validates: Requirements 2.4, 12.4**

- [x] 5. Build reusable UI components
  - Create Button component with loading and disabled states
  - Create Input component with error display
  - Create Card component for content containers
  - Create StatusBadge component for application status display
  - Create LoadingSpinner and ErrorMessage components
  - Create FormInput, FormSelect, FormCheckbox components integrated with React Hook Form
  - _Requirements: 11.1, 11.2, 11.5_

- [x] 6. Implement validation utilities
  - Create IC number format validator (XXXXXX-XX-XXXX)
  - Create phone number validator (Malaysian format)
  - Create email validator
  - Create positive integer validator for numeric fields
  - Create required field validator
  - Create file format validators (image, document, video)
  - _Requirements: 3.2, 3.5, 5.5, 11.2_

- [x] 6.1 Write property test for IC number format validation
  - **Property 5: IC number format validation**
  - **Validates: Requirements 3.2**

- [x] 6.2 Write property test for required field validation
  - **Property 4: Required field validation**
  - **Validates: Requirements 3.1, 3.3, 3.5, 5.1, 11.1**

- [x] 6.3 Write property test for numeric field positive integer validation
  - **Property 18: Numeric field positive integer validation**
  - **Validates: Requirements 5.5**

- [x] 6.4 Write property test for validation error message specificity
  - **Property 15: Validation error message specificity**
  - **Validates: Requirements 11.2**

- [x] 6.5 Write property test for error message clearing on correction
  - **Property 16: Error message clearing on correction**
  - **Validates: Requirements 11.5**

- [x] 6.6 Write property test for file format acceptance validation
  - **Property 6: File format acceptance validation**
  - **Validates: Requirements 4.2, 4.3, 6.2**

- [x] 7. Set up navigation structure
  - Create RootNavigator with Stack Navigator
  - Implement OnboardingNavigator for authentication flow
  - Implement MainNavigator for authenticated screens
  - Create nested navigators for BasicDetails, Verification, PropertyDetails, MediaUpload, PostSubmission, Settings
  - Add navigation type safety with TypeScript
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 7.1 Write property test for navigation workflow consistency
  - **Property 13: Navigation workflow consistency**
  - **Validates: Requirements 9.2**

- [x] 7.2 Write property test for form data preservation during navigation
  - **Property 2: Form data preservation during navigation**
  - **Validates: Requirements 2.3, 9.3**

- [x] 8. Implement authentication screens
  - Create SplashScreen with SecureStore token check
  - Create WelcomeScreen with intro message
  - Create MobileInputScreen with phone number input and OTP request
  - Create OTPScreen with 6-digit input, countdown timer, and resend button
  - Create AccountSetupScreen with user profile form
  - Create AuthSuccessScreen with navigation to dashboard
  - Integrate all screens with auth store and mock API
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 9. Implement dashboard screen
  - Create HomeDashboardScreen with application status badge display
  - Add shortcuts for "Continue Application" and "View Verification Status"
  - Display different UI based on ApplicationStatus (DRAFT, IN_PROGRESS, PENDING_REVIEW, VERIFIED, APPROVED, REJECTED)
  - Add navigation to profile and settings
  - _Requirements: 7.5, 8.5, 9.4_

- [x] 10. Implement basic details screens
  - Create OwnerDetailsFormScreen with React Hook Form integration
  - Add fields: full name, IC number, phone, email, address with validation
  - Create PropertySummaryFormScreen with property name, type, description, capacity
  - Create SaveDraftSuccessScreen with confirmation message
  - Integrate with listing store to save draft data
  - Update ApplicationStatus to IN_PROGRESS on save
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 11. Implement verification screens (DEPRECATED - See Task 21 for enhanced implementation)
  - Create MyKadFrontUpload screen with ImagePicker integration
  - Create MyKadBackUpload screen
  - Create SIJILUploadScreen with DocumentPicker for PDF/images
  - Create UploadProgressScreen with progress indicator and cancel button
  - Create VerificationStatusScreen with three states (PENDING, VERIFIED, REJECTED)
  - Add preview UI with remove/replace options for uploaded documents
  - Display rejection reason and re-upload button for REJECTED status
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 11.1 Write property test for upload progress monotonic increase
  - **Property 8: Upload progress monotonic increase**
  - **Validates: Requirements 4.4, 6.4**

- [x] 11.2 Write property test for upload cancellation cleanup
  - **Property 9: Upload cancellation cleanup**
  - **Validates: Requirements 6.5**

- [x] 12. Implement property details screens
  - Create PropertyInfoForm with size, type, floors, ownership fields
  - Create AddressMapPinScreen with Expo Location and draggable pin
  - Implement coordinate capture and storage on pin movement
  - Create FeaturesAmenitiesScreen with multi-select checklist
  - Create RoomsBedsDetailsScreen with bedroom, bathroom, beds per room inputs
  - Add validation for all numeric fields (positive integers)
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 12.1 Write property test for coordinate capture on map interaction
  - **Property 20: Coordinate capture on map interaction**
  - **Validates: Requirements 5.3**

- [x] 13. Implement media upload screens
  - Create ImageUploadScreen with multi-select (max 10 images)
  - Create VideoUploadScreen with video picker and metadata display
  - Create MediaGalleryScreen displaying all uploaded media with thumbnails
  - Add edit and remove actions for each media item
  - Create UploadProgressScreen with individual progress bars for each file
  - Create VideoProcessingStatusScreen with PROCESSING/COMPLETED/FAILED states
  - Integrate with media API for upload simulation
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

- [x] 13.1 Write property test for media upload limit enforcement
  - **Property 7: Media upload limit enforcement**
  - **Validates: Requirements 6.1**

- [x] 13.2 Write property test for video metadata display
  - **Property 19: Video metadata display**
  - **Validates: Requirements 6.3**

- [x] 13.3 Write property test for media gallery completeness
  - **Property 17: Media gallery completeness**
  - **Validates: Requirements 6.7**

- [x] 14. Implement submission screens
  - Create FinalSubmissionScreen with review of all entered data
  - Display owner details, property info, verification documents, and media
  - Add "Submit Application" button with completeness validation
  - Create SubmissionSuccessScreen with confetti animation
  - Update ApplicationStatus to PENDING_REVIEW on successful submission
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 14.1 Write property test for submission completeness validation
  - **Property 11: Submission completeness validation**
  - **Validates: Requirements 7.2**

- [x] 14.2 Write property test for application status valid transitions
  - **Property 10: Application status valid transitions**
  - **Validates: Requirements 3.4, 7.3, 8.5**

- [x] 15. Implement post-submission screens
  - Create PendingReviewScreen with status message
  - Create ApprovedScreen with success message
  - Create RejectedScreen with rejection remarks and resubmit button
  - Implement navigation to first section requiring changes on resubmit
  - Update dashboard to reflect current application status
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 16. Implement settings screens
  - Create UserProfileScreen with editable user information
  - Add phone number change with OTP verification
  - Create HelpFAQScreen with FAQ content
  - Create LogoutScreen with confirmation dialog
  - Implement logout functionality with token clearing and navigation to splash
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [x] 17. Add error handling and user feedback
  - Implement global error boundary for crash handling
  - Add toast notifications for API errors
  - Implement retry logic for failed API calls
  - Add network connectivity error handling
  - Display user-friendly error messages throughout the app
  - _Requirements: 11.3, 11.4_

- [x] 18. Implement accessibility features
  - Add accessible labels to all interactive elements
  - Ensure proper ARIA labels for form inputs
  - Verify color contrast meets WCAG AA standards
  - Test screen reader support for critical flows
  - Add keyboard navigation support where applicable
  - _Requirements: All_

- [x] 19. Performance optimization
  - Implement image compression before upload (max 1920x1080)
  - Add lazy loading for navigation screens
  - Optimize re-renders with React.memo for expensive components
  - Add debouncing for form validation
  - Test app performance on low-end devices
  - _Requirements: All_

- [x] 20. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 21. Enhance MyKad verification flow with camera/gallery and preview screens
  - Update VerificationNavigator to include preview screens in navigation stack
  - Extend listing store with temporary state (tempMyKadFront, tempMyKadBack) and confirmation methods
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_

- [x] 21.1 Create DocumentUploadOptions component
  - Build reusable component with "Take Photo" and "Choose from Gallery" buttons
  - Add permission request logic for camera and media library
  - Display error messages when permissions are denied with instructions
  - Handle permission results and trigger appropriate picker (camera or gallery)
  - _Requirements: 4.1, 4.2, 4.3, 4.14_

- [x] 21.2 Implement MyKadFrontUploadScreen with camera/gallery options
  - Replace static screen with DocumentUploadOptions component
  - Request camera permissions when "Take Photo" is selected
  - Request media library permissions when "Choose from Gallery" is selected
  - Launch expo-image-picker camera with MyKad aspect ratio (16:10)
  - Launch expo-image-picker gallery with image filtering
  - Store selected image URI in temporary state (tempMyKadFront)
  - Navigate to MyKadFrontPreviewScreen with image URI on successful selection
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 21.3 Create MyKadFrontPreviewScreen
  - Display captured/selected image in full screen preview
  - Add three action buttons: "Retake", "Replace", "Confirm"
  - "Retake" button navigates back to MyKadFrontUploadScreen and clears temp state
  - "Replace" button opens image picker again to select new image
  - "Confirm" button calls confirmMyKadFront() to persist image and navigates to MyKadBackUploadScreen
  - Add proper image scaling and aspect ratio handling
  - _Requirements: 4.5, 4.6_

- [x] 21.4 Implement MyKadBackUploadScreen with camera/gallery options
  - Implement same functionality as MyKadFrontUploadScreen but for back of MyKad
  - Use DocumentUploadOptions component
  - Store selected image URI in temporary state (tempMyKadBack)
  - Navigate to MyKadBackPreviewScreen with image URI on successful selection
  - _Requirements: 4.1, 4.2, 4.3, 4.7_

- [x] 21.5 Create MyKadBackPreviewScreen
  - Implement same functionality as MyKadFrontPreviewScreen but for back of MyKad
  - "Confirm" button calls confirmMyKadBack() to persist image and navigates to SIJILUploadScreen
  - _Requirements: 4.5, 4.8_

- [x] 21.6 Update SIJILUploadScreen to continue flow
  - Ensure proper navigation to next section (PropertyDetails or UploadProgress) after SIJIL upload
  - Update navigation flow to proceed to property details section
  - _Requirements: 4.8, 4.12_

- [x] 21.7 Write property test for camera permission request before camera launch
  - **Property 21: Camera permission request before camera launch**
  - **Validates: Requirements 4.2**

- [x] 21.8 Write property test for gallery permission request before gallery launch
  - **Property 22: Gallery permission request before gallery launch**
  - **Validates: Requirements 4.3**

- [x] 21.9 Write property test for MyKad upload navigation flow
  - **Property 23: MyKad upload navigation flow**
  - **Validates: Requirements 4.4, 4.5, 4.6, 4.7, 4.8**

- [x] 21.10 Write property test for image confirmation persistence
  - **Property 24: Image confirmation persistence**
  - **Validates: Requirements 4.5, 4.7**

- [x] 21.11 Write property test for permission denial error handling
  - **Property 25: Permission denial error handling**
  - **Validates: Requirements 4.14**

- [x] 22. Final checkpoint - Test complete MyKad upload flow
  - Test camera capture for both front and back MyKad
  - Test gallery selection for both front and back MyKad
  - Verify preview screens show correct images with all action buttons working
  - Test permission denial scenarios and error messages
  - Verify navigation flow proceeds correctly to SIJIL upload and beyond
  - Ensure all tests pass, ask the user if questions arise.
