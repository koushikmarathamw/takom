# Design Document

## Overview

The Homestay SIJIL Mobile POC is a React Native application built with Expo that provides a complete property registration workflow for Malaysian homeowners seeking MOTAC certification. The application follows a modular architecture with clear separation between presentation, business logic, and data layers. The design emphasizes offline-first capabilities, type safety with TypeScript, and a mock API layer that can be easily swapped for production endpoints.

The application uses React Navigation v6 for navigation, Zustand for state management, React Hook Form for form handling, and Expo's native modules for device capabilities (camera, location, secure storage). All API interactions are abstracted through a service layer that currently uses mock implementations with realistic delays and responses.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  (Screens, Components, Navigation, React Hook Form)     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                   Business Logic Layer                   │
│        (Zustand Stores, Custom Hooks, Validators)       │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                      Data Layer                          │
│         (API Services, Mock Data, SecureStore)          │
└─────────────────────────────────────────────────────────┘
```

### Navigation Architecture

The application uses a nested navigation structure:

```
RootNavigator (Stack)
├── SplashScreen
├── OnboardingNavigator (Stack)
│   ├── WelcomeScreen
│   ├── MobileInputScreen
│   ├── OTPScreen
│   ├── AccountSetupScreen
│   └── AuthSuccessScreen
└── MainNavigator (Stack)
    ├── HomeDashboardScreen
    ├── BasicDetailsNavigator (Stack)
    ├── VerificationNavigator (Stack)
    │   ├── MyKadFrontUploadScreen
    │   ├── MyKadFrontPreviewScreen
    │   ├── MyKadBackUploadScreen
    │   ├── MyKadBackPreviewScreen
    │   ├── SIJILUploadScreen
    │   ├── UploadProgressScreen
    │   └── VerificationStatusScreen
    ├── PropertyDetailsNavigator (Stack)
    ├── MediaUploadNavigator (Stack)
    ├── FinalSubmissionScreen
    ├── SubmissionSuccessScreen
    ├── PostSubmissionNavigator (Stack)
    └── SettingsNavigator (Stack)
```

### State Management Architecture

Two primary Zustand stores manage application state:

1. **Auth Store**: Manages authentication state, user profile, and tokens
2. **Listing Store**: Manages property listing data, application status, and progress

Both stores persist to AsyncStorage for offline capability and state restoration.

## Components and Interfaces

### Core Type Definitions

```typescript
// User and Authentication Types
interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  icNumber: string;
  address: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
}

// Listing Types
type ApplicationStatus = 
  | 'DRAFT' 
  | 'IN_PROGRESS' 
  | 'PENDING_REVIEW' 
  | 'VERIFIED' 
  | 'APPROVED' 
  | 'REJECTED';

type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

type PropertyType = 'APARTMENT' | 'LANDED' | 'KAMPUNG_HOUSE';

interface OwnerDetails {
  fullName: string;
  icNumber: string;
  phoneNumber: string;
  email: string;
  address: string;
}

interface PropertySummary {
  propertyName: string;
  propertyType: PropertyType;
  description: string;
  expectedCapacity: number;
}

interface PropertyDetails {
  size: number;
  type: PropertyType;
  floors: number;
  ownershipType: string;
  amenities: string[];
  bedrooms: number;
  bathrooms: number;
  bedsPerRoom: Record<string, number>;
}

interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

interface VerificationDocuments {
  myKadFront: string | null;
  myKadBack: string | null;
  sijilDocument: string | null;
}

interface MediaItem {
  id: string;
  uri: string;
  type: 'image' | 'video';
  uploadProgress: number;
  processingStatus?: 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

interface Listing {
  id: string;
  status: ApplicationStatus;
  ownerDetails: OwnerDetails | null;
  propertySummary: PropertySummary | null;
  propertyDetails: PropertyDetails | null;
  location: Location | null;
  verificationDocuments: VerificationDocuments;
  verificationStatus: VerificationStatus;
  verificationRemarks: string | null;
  media: MediaItem[];
  submittedAt: string | null;
  reviewRemarks: string | null;
}
```

### API Service Interfaces

```typescript
// Auth API
interface AuthAPI {
  requestOTP(phoneNumber: string): Promise<{ success: boolean }>;
  verifyOTP(phoneNumber: string, otp: string): Promise<AuthTokens>;
  setupAccount(userData: Partial<User>): Promise<User>;
  refreshToken(refreshToken: string): Promise<AuthTokens>;
  logout(): Promise<void>;
}

// Listing API
interface ListingAPI {
  createListing(): Promise<{ listingId: string }>;
  saveDraft(listingId: string, data: Partial<Listing>): Promise<void>;
  getListing(listingId: string): Promise<Listing>;
  submitListing(listingId: string): Promise<{ success: boolean }>;
  getListingStatus(listingId: string): Promise<ApplicationStatus>;
}

// Media API
interface MediaAPI {
  uploadImage(
    listingId: string, 
    imageUri: string, 
    onProgress: (progress: number) => void
  ): Promise<{ url: string }>;
  
  uploadVideo(
    listingId: string, 
    videoUri: string, 
    onProgress: (progress: number) => void
  ): Promise<{ url: string; processingStatus: string }>;
  
  deleteMedia(listingId: string, mediaId: string): Promise<void>;
  
  getVideoProcessingStatus(mediaId: string): Promise<{
    status: 'PROCESSING' | 'COMPLETED' | 'FAILED';
  }>;
}
```

### Zustand Store Interfaces

```typescript
// Auth Store
interface AuthStore extends AuthState {
  login: (tokens: AuthTokens, user: User) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  loadAuthState: () => Promise<void>;
}

// Listing Store
interface ListingStore {
  listing: Listing | null;
  isLoading: boolean;
  error: string | null;
  
  createListing: () => Promise<void>;
  updateOwnerDetails: (details: OwnerDetails) => Promise<void>;
  updatePropertySummary: (summary: PropertySummary) => Promise<void>;
  updatePropertyDetails: (details: PropertyDetails) => Promise<void>;
  updateLocation: (location: Location) => Promise<void>;
  uploadVerificationDocument: (
    type: 'myKadFront' | 'myKadBack' | 'sijilDocument',
    uri: string
  ) => Promise<void>;
  addMedia: (media: MediaItem) => void;
  removeMedia: (mediaId: string) => Promise<void>;
  submitListing: () => Promise<void>;
  loadListing: () => Promise<void>;
  resetListing: () => void;
}
```

### Component Structure

```
src/components/
├── common/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── StatusBadge.tsx
│   ├── LoadingSpinner.tsx
│   └── ErrorMessage.tsx
├── forms/
│   ├── FormInput.tsx
│   ├── FormSelect.tsx
│   ├── FormCheckbox.tsx
│   └── FormError.tsx
├── media/
│   ├── ImagePicker.tsx
│   ├── VideoPicker.tsx
│   ├── MediaPreview.tsx
│   ├── UploadProgress.tsx
│   └── MediaGallery.tsx
├── verification/
│   ├── DocumentUploadOptions.tsx (Camera/Gallery selection)
│   ├── DocumentPreview.tsx (Preview with retake/confirm)
│   ├── CameraCapture.tsx (Camera interface)
│   └── VerificationStatusCard.tsx
└── navigation/
    ├── NavigationHeader.tsx
    └── ProgressIndicator.tsx
```

## MyKad Upload Flow Design

### Screen Flow

The MyKad verification process follows a 4-screen flow with camera/gallery integration:

1. **MyKadFrontUploadScreen**: 
   - Displays two action buttons: "Take Photo" and "Choose from Gallery"
   - Requests camera permissions when "Take Photo" is selected
   - Requests media library permissions when "Choose from Gallery" is selected
   - On image capture/selection, navigates to MyKadFrontPreviewScreen with image URI

2. **MyKadFrontPreviewScreen**:
   - Displays the captured/selected image in full screen
   - Provides three action buttons: "Retake" (returns to upload screen), "Replace" (opens picker again), "Confirm" (proceeds to next)
   - On confirm, stores image URI in listing store and navigates to MyKadBackUploadScreen

3. **MyKadBackUploadScreen**:
   - Same functionality as MyKadFrontUploadScreen but for back of MyKad
   - On image capture/selection, navigates to MyKadBackPreviewScreen with image URI

4. **MyKadBackPreviewScreen**:
   - Same functionality as MyKadFrontPreviewScreen but for back of MyKad
   - On confirm, stores image URI in listing store and navigates to SIJILUploadScreen

### Permission Handling

```typescript
interface PermissionResult {
  granted: boolean;
  canAskAgain: boolean;
}

async function requestCameraPermission(): Promise<PermissionResult> {
  const { status, canAskAgain } = await Camera.requestCameraPermissionsAsync();
  return { granted: status === 'granted', canAskAgain };
}

async function requestMediaLibraryPermission(): Promise<PermissionResult> {
  const { status, canAskAgain } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return { granted: status === 'granted', canAskAgain };
}
```

### Camera Integration

Using `expo-image-picker` for both camera and gallery:

```typescript
// Camera capture
const result = await ImagePicker.launchCameraAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [16, 10], // MyKad aspect ratio
  quality: 0.8,
});

// Gallery selection
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [16, 10],
  quality: 0.8,
});
```

### State Management for MyKad Upload

The listing store will be extended with temporary state for the upload flow:

```typescript
interface ListingStore {
  // ... existing fields
  tempMyKadFront: string | null; // Temporary storage before confirmation
  tempMyKadBack: string | null;  // Temporary storage before confirmation
  
  setTempMyKadFront: (uri: string) => void;
  confirmMyKadFront: () => void; // Moves temp to permanent storage
  setTempMyKadBack: (uri: string) => void;
  confirmMyKadBack: () => void;
}
```

## Data Models

### Data Flow

1. **Authentication Flow**:
   - User enters phone number → Mock OTP sent → User enters OTP → Tokens generated → Stored in SecureStore → Auth state updated

2. **Listing Creation Flow**:
   - User authenticated → Create listing → Listing ID generated → Store in Listing Store → Begin data collection

3. **Data Persistence Flow**:
   - Form submitted → Validate data → Update Zustand store → Store persists to AsyncStorage → API call to save draft

4. **Media Upload Flow**:
   - User selects media → Preview shown → Upload initiated → Progress tracked → Media URL returned → Added to listing

5. **Submission Flow**:
   - User reviews data → Validates completeness → Submits → Status changes to PENDING_REVIEW → Success screen shown

### Data Validation Rules

- **IC Number**: Must match format XXXXXX-XX-XXXX (6 digits, 2 digits, 4 digits)
- **Phone Number**: Must start with +60 or 0, followed by 9-10 digits
- **Email**: Must match standard email regex pattern
- **Property Capacity**: Must be positive integer between 1 and 50
- **Property Size**: Must be positive number
- **Bedrooms/Bathrooms**: Must be positive integers
- **Images**: Maximum 10 images, each under 10MB, formats: JPEG, PNG
- **Video**: Maximum 1 video, under 100MB, formats: MP4, MOV

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Authentication token round-trip persistence

*For any* authenticated user session with valid tokens and user data, storing them in SecureStore and then retrieving them should return equivalent values.

**Validates: Requirements 1.5, 2.2**

### Property 2: Form data preservation during navigation

*For any* form with entered data, navigating away and returning to the form should preserve all entered field values without loss.

**Validates: Requirements 2.3, 9.3**

### Property 3: Draft state round-trip after app restart

*For any* saved draft with entered data, force-closing the application and reopening should restore the draft with all previously entered data intact.

**Validates: Requirements 2.1, 2.5**

### Property 4: Required field validation

*For any* form submission with one or more empty required fields, the validation should fail and display field-specific error messages for each missing field.

**Validates: Requirements 3.1, 3.3, 3.5, 5.1, 11.1**

### Property 5: IC number format validation

*For any* string that does not match the Malaysian IC format (XXXXXX-XX-XXXX where X is a digit), the validation function should reject it, and for any string that matches the format, it should accept it.

**Validates: Requirements 3.2**

### Property 6: File format acceptance validation

*For any* image upload (MyKAD or property images), JPEG and PNG formats should be accepted, and for any document upload (SIJIL), PDF and image formats should be accepted, while all other formats should be rejected.

**Validates: Requirements 4.2, 4.3, 6.2**

### Property 7: Media upload limit enforcement

*For any* attempt to select more than 10 images, the application should prevent the selection and display an error message indicating the limit.

**Validates: Requirements 6.1**

### Property 8: Upload progress monotonic increase

*For any* media or document upload, the progress value should start at 0, monotonically increase (never decrease), and end at 100 without skipping the final value.

**Validates: Requirements 4.4, 6.4**

### Property 9: Upload cancellation cleanup

*For any* ongoing upload, cancelling the upload should immediately stop progress updates, remove the incomplete file from the media list, and free associated resources.

**Validates: Requirements 6.5**

### Property 10: Application status valid transitions

*For any* listing, the application status should only transition through valid sequences: DRAFT → IN_PROGRESS → PENDING_REVIEW → (APPROVED | REJECTED), and never skip states or transition backwards except from REJECTED to IN_PROGRESS.

**Validates: Requirements 3.4, 7.3, 8.5**

### Property 11: Submission completeness validation

*For any* listing submission attempt, if any required section (owner details, property summary, verification documents, property details, or media) is incomplete, the submission should be rejected with indicators showing which specific sections are missing data.

**Validates: Requirements 7.2**

### Property 12: Logout complete cleanup

*For any* authenticated session, logging out should clear all tokens from SecureStore, reset authentication state to unauthenticated, and navigate to the splash screen.

**Validates: Requirements 2.4, 12.4**

### Property 13: Navigation workflow consistency

*For any* completed form section in the registration workflow, the next navigation destination should be the subsequent section in the defined order (Basic Details → Verification → Property Details → Media Upload → Submission).

**Validates: Requirements 9.2**

### Property 14: Mock API delay bounds

*For any* API call to the mock layer, the response should be delayed by a duration between 500ms and 2000ms inclusive.

**Validates: Requirements 10.1**

### Property 15: Validation error message specificity

*For any* validation error on a form field, the error message should reference the specific field name and clearly describe the validation requirement that was not met.

**Validates: Requirements 11.2**

### Property 16: Error message clearing on correction

*For any* form field displaying a validation error, correcting the field value to meet validation requirements should immediately clear the error message for that field.

**Validates: Requirements 11.5**

### Property 17: Media gallery completeness

*For any* set of uploaded media items, the media gallery should display all items with their correct type (image or video), thumbnail preview, and provide both edit and remove action buttons for each item.

**Validates: Requirements 6.7**

### Property 18: Numeric field positive integer validation

*For any* numeric input field requiring positive integers (bedroom count, bathroom count, capacity), entering zero, negative numbers, or non-integer values should fail validation with an appropriate error message.

**Validates: Requirements 5.5**

### Property 19: Video metadata display

*For any* selected video file, the application should extract and display both resolution and duration metadata before upload begins.

**Validates: Requirements 6.3**

### Property 20: Coordinate capture on map interaction

*For any* map pin movement, the application should capture the new latitude and longitude coordinates and store them in the listing location data.

**Validates: Requirements 5.3**

### Property 21: Camera permission request before camera launch

*For any* attempt to open the camera, the application should first request camera permissions, and only launch the camera if permissions are granted.

**Validates: Requirements 4.2**

### Property 22: Gallery permission request before gallery launch

*For any* attempt to open the image gallery, the application should first request media library permissions, and only launch the gallery if permissions are granted.

**Validates: Requirements 4.3**

### Property 23: MyKad upload navigation flow

*For any* MyKad upload session starting from MyKadFrontUploadScreen, the navigation sequence should follow: Front Upload → Front Preview → Back Upload → Back Preview → SIJIL Upload, without skipping any screen.

**Validates: Requirements 4.4, 4.5, 4.6, 4.7, 4.8**

### Property 24: Image confirmation persistence

*For any* confirmed MyKad image (front or back), the image URI should be stored in the listing store and remain accessible throughout the session until explicitly replaced.

**Validates: Requirements 4.5, 4.7**

### Property 25: Permission denial error handling

*For any* camera or gallery permission denial, the application should display an error message with instructions and not attempt to launch the camera or gallery.

**Validates: Requirements 4.14**

## Error Handling

### Error Categories

1. **Validation Errors**: Field-level validation failures displayed inline
2. **Network Errors**: API call failures with retry options
3. **Upload Errors**: Media upload failures with retry capability
4. **Authentication Errors**: Token expiration, invalid credentials
5. **State Errors**: Corrupted state data, missing required data

### Error Handling Strategy

- **Validation Errors**: Display immediately on field blur or form submission
- **Network Errors**: Show toast notification with retry button
- **Upload Errors**: Display error on upload item with retry option
- **Authentication Errors**: Clear tokens and redirect to login
- **State Errors**: Reset to safe state and notify user

### Error Recovery Mechanisms

- **Automatic Retry**: Network requests retry up to 3 times with exponential backoff
- **Draft Recovery**: Corrupted drafts fall back to last known good state
- **Token Refresh**: Expired tokens automatically refresh using refresh token
- **Offline Queue**: Failed uploads queue for retry when connectivity restored

## Testing Strategy

### Unit Testing

The application will use Jest and React Native Testing Library for unit tests covering:

- **Validation Functions**: Test IC format validation, email validation, phone number validation
- **Store Actions**: Test Zustand store state updates and side effects
- **API Services**: Test mock API response generation and delay simulation
- **Utility Functions**: Test data transformation, formatting, and helper functions
- **Component Rendering**: Test component rendering with various props and states

Example unit tests:
- IC number validator correctly accepts valid formats and rejects invalid formats
- Auth store login action correctly updates state and persists tokens
- Mock API delay falls within expected range
- Form input component displays error messages when validation fails

### Property-Based Testing

The application will use fast-check (JavaScript property-based testing library) for property-based tests. Each property-based test will run a minimum of 100 iterations to ensure comprehensive coverage across the input space.

Property-based tests will be tagged with comments explicitly referencing the correctness property from this design document using the format: `// Feature: homestay-sijil-mobile-poc, Property {number}: {property_text}`

Each correctness property listed in the Correctness Properties section will be implemented as a single property-based test.

**Property Test Examples**:

1. **Token Persistence Property**: Generate random token objects, store in SecureStore, retrieve, and verify equivalence
2. **Form Data Preservation Property**: Generate random form data, simulate navigation, verify data unchanged
3. **Upload Progress Property**: Generate random upload sequences, verify progress values never decrease
4. **Status Transition Property**: Generate random status change sequences, verify only valid transitions occur

### Integration Testing

Integration tests will verify:
- Complete authentication flow from phone input to dashboard
- End-to-end listing creation and submission
- Media upload and gallery management
- Navigation flow through all screens
- State persistence across app restarts

### Testing Tools

- **Jest**: Test runner and assertion library
- **React Native Testing Library**: Component testing utilities
- **fast-check**: Property-based testing library
- **@testing-library/react-hooks**: Hook testing utilities

### Test Coverage Goals

- Unit test coverage: 80% of business logic and utilities
- Property-based tests: All 15 correctness properties implemented
- Integration tests: All critical user flows covered
- Component tests: All reusable components tested

## Implementation Notes

### Mock API Implementation

Mock APIs will use `setTimeout` to simulate network delays (500-2000ms random). Mock data will be stored in `src/mocks/` directory with realistic sample data for users, listings, and responses.

### Expo Modules Used

- **expo-secure-store**: Token storage
- **expo-image-picker**: Image selection
- **expo-document-picker**: Document selection
- **expo-av**: Video preview and playback
- **expo-location**: GPS coordinates for map pin
- **@react-native-async-storage/async-storage**: State persistence

### TypeScript Configuration

Strict mode enabled with:
- `strict: true`
- `noImplicitAny: true`
- `strictNullChecks: true`
- `noUnusedLocals: true`

### Performance Considerations

- Image compression before upload (max 1920x1080)
- Lazy loading for navigation screens
- Memoization for expensive computations
- Debounced form validation
- Optimized re-renders with React.memo

### Accessibility

- All interactive elements have accessible labels
- Form inputs have proper ARIA labels
- Color contrast meets WCAG AA standards
- Screen reader support for all critical flows
- Keyboard navigation support where applicable
