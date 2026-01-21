# Design Document

## Overview

The Supabase Admin Integration transforms the MOTAC Homestay SIJIL Admin Dashboard from a mock data system to a production-ready application backed by Supabase. The design follows a layered architecture with clear separation between the Next.js frontend, API routes, and Supabase backend services.

The application uses Supabase Auth for authentication, Supabase Database (PostgreSQL) for data storage with Row Level Security, and Supabase Storage for file management. All API interactions are handled through Next.js API routes that act as a secure backend-for-frontend layer, preventing direct client-side database access and enforcing business logic.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│         (Next.js Pages, React Components, UI)           │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                   API Routes Layer                       │
│    (Next.js API Routes, Business Logic, Validation)     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────┐
│                   Supabase Services                      │
│        (Auth, Database, Storage, Row Level Security)    │
└─────────────────────────────────────────────────────────┘
```

### Database Schema Design


#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone_number TEXT NOT NULL,
  ic_number TEXT UNIQUE NOT NULL,
  address TEXT NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('user')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Admin Users Table
```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'moderator')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_login TIMESTAMPTZ
);
```

#### Applications Table
```sql
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  property_name TEXT NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('apartment', 'house', 'villa', 'townhouse', 'landed', 'kampung_house')),
  description TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'pending_review', 'verified', 'approved', 'rejected')),
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  verification_remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```


#### Property Details Table
```sql
CREATE TABLE property_details (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
  size DECIMAL,
  floors INTEGER,
  ownership_type TEXT,
  bedrooms INTEGER,
  bathrooms INTEGER,
  amenities JSONB DEFAULT '[]',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  location_address TEXT,
  expected_capacity INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Documents Table
```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('mykad_front', 'mykad_back', 'sijil')),
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Media Table
```sql
CREATE TABLE media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  file_size INTEGER,
  duration INTEGER,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);
```


### Row Level Security Policies

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;

-- Admin users can read all users
CREATE POLICY "Admin users can read all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.status = 'active'
    )
  );

-- Admin users can read and update all applications
CREATE POLICY "Admin users can read all applications"
  ON applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.status = 'active'
    )
  );

CREATE POLICY "Admin users can update all applications"
  ON applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.status = 'active'
    )
  );

-- Similar policies for property_details, documents, and media tables
```


## Components and Interfaces

### TypeScript Type Definitions

```typescript
// Database Types (generated from Supabase schema)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          full_name: string
          email: string
          phone_number: string
          ic_number: string
          address: string
          role: 'user'
          status: 'active' | 'inactive' | 'suspended'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      admin_users: {
        Row: {
          id: string
          email: string
          name: string
          role: 'admin' | 'moderator'
          status: 'active' | 'inactive'
          created_at: string
          last_login: string | null
        }
        Insert: Omit<Database['public']['Tables']['admin_users']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['admin_users']['Insert']>
      }
      applications: {
        Row: {
          id: string
          user_id: string
          property_name: string
          property_type: 'apartment' | 'house' | 'villa' | 'townhouse' | 'landed' | 'kampung_house'
          description: string | null
          status: 'draft' | 'in_progress' | 'pending_review' | 'verified' | 'approved' | 'rejected'
          verification_status: 'pending' | 'verified' | 'rejected'
          submitted_at: string | null
          reviewed_at: string | null
          rejection_reason: string | null
          verification_remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['applications']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['applications']['Insert']>
      }
      property_details: {
        Row: {
          id: string
          application_id: string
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
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['property_details']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['property_details']['Insert']>
      }
      documents: {
        Row: {
          id: string
          application_id: string
          document_type: 'mykad_front' | 'mykad_back' | 'sijil'
          file_url: string
          file_name: string
          file_size: number | null
          uploaded_at: string
        }
        Insert: Omit<Database['public']['Tables']['documents']['Row'], 'id' | 'uploaded_at'>
        Update: Partial<Database['public']['Tables']['documents']['Insert']>
      }
      media: {
        Row: {
          id: string
          application_id: string
          media_type: 'image' | 'video'
          file_url: string
          thumbnail_url: string | null
          file_size: number | null
          duration: number | null
          uploaded_at: string
        }
        Insert: Omit<Database['public']['Tables']['media']['Row'], 'id' | 'uploaded_at'>
        Update: Partial<Database['public']['Tables']['media']['Insert']>
      }
    }
  }
}
```


### API Response Types

```typescript
// Application with joined data
export interface ApplicationWithDetails {
  id: string
  user_id: string
  property_name: string
  property_type: string
  description: string | null
  status: string
  verification_status: string
  submitted_at: string | null
  reviewed_at: string | null
  rejection_reason: string | null
  user: {
    id: string
    full_name: string
    email: string
    phone_number: string
    ic_number: string
  }
  property_details: {
    size: number | null
    floors: number | null
    bedrooms: number | null
    bathrooms: number | null
    amenities: string[]
    latitude: number | null
    longitude: number | null
    location_address: string | null
  } | null
  documents: Array<{
    id: string
    document_type: string
    file_url: string
    file_name: string
  }>
  media: Array<{
    id: string
    media_type: string
    file_url: string
    thumbnail_url: string | null
  }>
}

// Dashboard statistics
export interface DashboardStats {
  totalApplications: number
  pendingReview: number
  approved: number
  rejected: number
  totalUsers: number
  recentSubmissions: number
  applicationsByStatus: Record<string, number>
  usersByStatus: Record<string, number>
}

// Pagination response
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
```


### Supabase Client Configuration

```typescript
// lib/supabase/client.ts - Browser client
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/lib/types/database'

export const createClient = () => {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!
  )
}

// lib/supabase/server.ts - Server client for API routes
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/types/database'

export const createClient = () => {
  const cookieStore = cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ name, value: '', ...options })
        },
      },
    }
  )
}
```


### API Route Implementations

#### Authentication API
```typescript
// app/api/auth/login/route.ts
export async function POST(request: NextRequest) {
  const supabase = createClient()
  const { email, password } = await request.json()
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 })
  }
  
  // Check if user is admin
  const { data: adminUser } = await supabase
    .from('admin_users')
    .select('*')
    .eq('id', data.user.id)
    .single()
  
  if (!adminUser) {
    await supabase.auth.signOut()
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }
  
  return NextResponse.json({ success: true, data: { user: adminUser } })
}
```

#### Applications Listing API
```typescript
// app/api/applications/route.ts
export async function GET(request: NextRequest) {
  const supabase = createClient()
  const searchParams = request.nextUrl.searchParams
  
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  const status = searchParams.get('status')
  const search = searchParams.get('search')
  
  let query = supabase
    .from('applications')
    .select(`
      *,
      user:users(*),
      property_details(*),
      documents(*),
      media(*)
    `, { count: 'exact' })
  
  if (status) {
    query = query.eq('status', status)
  }
  
  if (search) {
    query = query.or(`property_name.ilike.%${search}%,user.full_name.ilike.%${search}%`)
  }
  
  const { data, error, count } = await query
    .range((page - 1) * limit, page * limit - 1)
    .order('created_at', { ascending: false })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({
    data,
    total: count,
    page,
    limit,
    totalPages: Math.ceil((count || 0) / limit)
  })
}
```


#### Application Status Update API
```typescript
// app/api/applications/[id]/status/route.ts
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()
  const { status, rejection_reason, verification_status } = await request.json()
  
  const updateData: any = {
    updated_at: new Date().toISOString()
  }
  
  if (status) {
    updateData.status = status
    if (status === 'approved' || status === 'rejected') {
      updateData.reviewed_at = new Date().toISOString()
    }
  }
  
  if (rejection_reason) {
    updateData.rejection_reason = rejection_reason
  }
  
  if (verification_status) {
    updateData.verification_status = verification_status
  }
  
  const { data, error } = await supabase
    .from('applications')
    .update(updateData)
    .eq('id', params.id)
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({ success: true, data })
}
```

#### Dashboard Statistics API
```typescript
// app/api/dashboard/stats/route.ts
export async function GET() {
  const supabase = createClient()
  
  // Get application counts by status
  const { data: applications } = await supabase
    .from('applications')
    .select('status')
  
  const applicationsByStatus = applications?.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1
    return acc
  }, {} as Record<string, number>) || {}
  
  // Get total users
  const { count: totalUsers } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
  
  // Get recent submissions (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  
  const { count: recentSubmissions } = await supabase
    .from('applications')
    .select('*', { count: 'exact', head: true })
    .gte('submitted_at', thirtyDaysAgo.toISOString())
  
  return NextResponse.json({
    totalApplications: applications?.length || 0,
    pendingReview: applicationsByStatus['pending_review'] || 0,
    approved: applicationsByStatus['approved'] || 0,
    rejected: applicationsByStatus['rejected'] || 0,
    totalUsers: totalUsers || 0,
    recentSubmissions: recentSubmissions || 0,
    applicationsByStatus,
  })
}
```


#### CSV Export API
```typescript
// app/api/reports/applications/csv/route.ts
export async function GET(request: NextRequest) {
  const supabase = createClient()
  const searchParams = request.nextUrl.searchParams
  
  const status = searchParams.get('status')
  const startDate = searchParams.get('startDate')
  const endDate = searchParams.get('endDate')
  
  let query = supabase
    .from('applications')
    .select(`
      *,
      user:users(full_name, email, phone_number, ic_number),
      property_details(size, bedrooms, bathrooms, location_address)
    `)
  
  if (status) query = query.eq('status', status)
  if (startDate) query = query.gte('submitted_at', startDate)
  if (endDate) query = query.lte('submitted_at', endDate)
  
  const { data, error } = await query
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  // Convert to CSV
  const csv = convertToCSV(data)
  
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="applications-${new Date().toISOString()}.csv"`
    }
  })
}

function convertToCSV(data: any[]): string {
  if (!data || data.length === 0) return ''
  
  const headers = [
    'Application ID',
    'Property Name',
    'Owner Name',
    'Email',
    'Phone',
    'IC Number',
    'Status',
    'Verification Status',
    'Submitted Date',
    'Location'
  ]
  
  const rows = data.map(app => [
    app.id,
    app.property_name,
    app.user?.full_name || '',
    app.user?.email || '',
    app.user?.phone_number || '',
    app.user?.ic_number || '',
    app.status,
    app.verification_status,
    app.submitted_at || '',
    app.property_details?.location_address || ''
  ])
  
  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')
}
```


### Storage Configuration

```typescript
// Supabase Storage Buckets Configuration
const storageBuckets = {
  documents: {
    name: 'documents',
    public: false,
    fileSizeLimit: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf']
  },
  images: {
    name: 'images',
    public: true,
    fileSizeLimit: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png']
  },
  videos: {
    name: 'videos',
    public: true,
    fileSizeLimit: 100 * 1024 * 1024, // 100MB
    allowedMimeTypes: ['video/mp4', 'video/quicktime']
  }
}

// File upload helper
export async function uploadFile(
  bucket: string,
  path: string,
  file: File
): Promise<{ url: string; error: string | null }> {
  const supabase = createClient()
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false
    })
  
  if (error) {
    return { url: '', error: error.message }
  }
  
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path)
  
  return { url: publicUrl, error: null }
}
```


## Data Models

### Data Flow

1. **Authentication Flow**:
   - Admin enters email/password → Supabase Auth validates → Session created → Check admin_users table → Store session cookie → Redirect to dashboard

2. **Application Listing Flow**:
   - Request with filters → API route validates session → Query Supabase with joins → Apply pagination → Return formatted data

3. **Status Update Flow**:
   - Admin updates status → API route validates → Check valid transition → Update database → Return updated record

4. **CSV Export Flow**:
   - Request with filters → API route queries Supabase → Format as CSV → Stream response with headers

5. **File Upload Flow** (for mobile app):
   - Mobile app uploads file → Validate file type/size → Upload to Supabase Storage → Store URL in database → Return public URL

### Status Transition Rules

Valid application status transitions:
- DRAFT → IN_PROGRESS
- IN_PROGRESS → PENDING_REVIEW
- PENDING_REVIEW → VERIFIED
- VERIFIED → APPROVED
- VERIFIED → REJECTED
- REJECTED → IN_PROGRESS (resubmission)

Invalid transitions will be rejected by the API with an error message.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Authentication session persistence

*For any* successful authentication with valid credentials, the session token should be stored in cookies and remain valid until expiration or logout.

**Validates: Requirements 1.1, 1.3**

### Property 2: Database query result type safety

*For any* database query, the returned data should match the TypeScript type definition for that table, with no runtime type mismatches.

**Validates: Requirements 15.1, 15.4**

### Property 3: RLS policy enforcement

*For any* database query from an unauthenticated user, the query should be rejected, and for any authenticated admin user, the query should return data according to RLS policies.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6**

### Property 4: Status transition validation

*For any* application status update, if the transition is invalid according to the status workflow, the update should be rejected with an error message.

**Validates: Requirements 7.4**

### Property 5: Pagination consistency

*For any* paginated query with page number P and limit L, the returned data should contain at most L records, and requesting page P+1 should return the next L records without overlap.

**Validates: Requirements 5.1**

### Property 6: CSV export completeness

*For any* CSV export request with filters, all applications matching the filters should be included in the CSV output with all specified columns present.

**Validates: Requirements 10.4**

### Property 7: File upload validation

*For any* file upload attempt, if the file type is not in the allowed MIME types or file size exceeds the limit, the upload should be rejected with a specific error message.

**Validates: Requirements 11.1, 11.2**

### Property 8: Join query completeness

*For any* application detail query, the returned object should include all related data from users, property_details, documents, and media tables where relationships exist.

**Validates: Requirements 6.2, 6.3, 6.4, 6.5**

### Property 9: Search functionality accuracy

*For any* search query with a search term, all returned results should contain the search term in at least one of the searchable fields (property name, user name, IC number).

**Validates: Requirements 5.5**

### Property 10: Dashboard statistics accuracy

*For any* dashboard statistics request, the sum of applications by status should equal the total applications count.

**Validates: Requirements 9.1**

### Property 11: Session expiration handling

*For any* API request with an expired session token, the system should return a 401 Unauthorized error and not execute the requested operation.

**Validates: Requirements 1.6, 1.7**

### Property 12: Foreign key integrity

*For any* application record, the user_id should reference an existing user in the users table, and deleting a user should cascade delete all related applications.

**Validates: Requirements 2.7**


## Error Handling

### Error Categories

1. **Authentication Errors**: Invalid credentials, expired sessions, unauthorized access
2. **Database Errors**: Query failures, constraint violations, connection issues
3. **Validation Errors**: Invalid input data, failed business rule checks
4. **Storage Errors**: File upload failures, invalid file types, size limit exceeded
5. **Network Errors**: Timeout, connection refused, DNS resolution failures

### Error Response Format

```typescript
interface ErrorResponse {
  error: string
  message?: string
  code?: string
  details?: Record<string, any>
}
```

### Error Handling Strategy

- **Authentication Errors**: Return 401/403 status, clear session, redirect to login
- **Database Errors**: Return 500 status, log error details, return generic message to client
- **Validation Errors**: Return 400 status with specific field errors
- **Storage Errors**: Return 400/500 status with specific error message
- **Network Errors**: Implement retry logic with exponential backoff, show user-friendly message

### Error Recovery Mechanisms

- **Session Expiration**: Automatic token refresh using Supabase refresh token
- **Database Connection**: Connection pooling with automatic reconnection
- **Failed Uploads**: Retry mechanism with progress tracking
- **Query Timeouts**: Implement query timeout limits and fallback responses


## Testing Strategy

### Unit Testing

The application will use Jest and React Testing Library for unit tests covering:

- **API Route Handlers**: Test each API route with various inputs and edge cases
- **Database Queries**: Test query construction and result formatting
- **Validation Functions**: Test input validation and business rule enforcement
- **CSV Generation**: Test CSV formatting with various data sets
- **Type Safety**: Test that database types match runtime data

Example unit tests:
- Authentication API returns correct response for valid/invalid credentials
- Application listing API applies filters correctly
- Status update API validates transitions properly
- CSV export includes all required columns

### Integration Testing

Integration tests will verify:
- Complete authentication flow from login to dashboard
- End-to-end application listing with filters and pagination
- Status update flow with database persistence
- CSV export with real database queries
- File upload to Supabase Storage

### Property-Based Testing

The application will use fast-check for property-based tests. Each property-based test will run a minimum of 100 iterations.

Property-based tests will be tagged with comments using the format: `// Feature: supabase-admin-integration, Property {number}: {property_text}`

**Property Test Examples**:

1. **Pagination Property**: Generate random page numbers and limits, verify no overlap between pages
2. **Status Transition Property**: Generate random status sequences, verify only valid transitions succeed
3. **Search Property**: Generate random search terms, verify all results contain the term
4. **CSV Export Property**: Generate random filter combinations, verify all matching records are included

### Testing Tools

- **Jest**: Test runner and assertion library
- **React Testing Library**: Component testing utilities
- **fast-check**: Property-based testing library
- **Supertest**: HTTP API testing
- **@supabase/supabase-js**: Supabase client for testing

### Test Coverage Goals

- Unit test coverage: 80% of API routes and utility functions
- Property-based tests: All 12 correctness properties implemented
- Integration tests: All critical user flows covered
- Type safety: Zero TypeScript compilation errors


## Implementation Notes

### Environment Variables

Required environment variables in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://kdfwfolrtuptvhexazjk.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_pwtoQehMKY8fbE1KfOy4yg_yHHV-J1M
```

### Supabase Setup Steps

1. Create database tables using provided SQL schema
2. Enable Row Level Security on all tables
3. Create RLS policies for admin access
4. Create storage buckets (documents, images, videos)
5. Configure bucket policies and file size limits
6. Create admin users in admin_users table
7. Set up authentication providers (email/password)

### Migration from DummyJSON

1. Replace `lib/api-client.ts` with Supabase client
2. Update all API routes to use Supabase queries
3. Update TypeScript types to match database schema
4. Remove mock data dependencies
5. Update frontend components to use new API responses
6. Test all functionality with real Supabase data

### Performance Considerations

- Use database indexes on frequently queried columns (status, user_id, submitted_at)
- Implement query result caching for dashboard statistics
- Use Supabase connection pooling for API routes
- Optimize joins to fetch only required columns
- Implement pagination for all list endpoints
- Use Supabase CDN for storage file delivery

### Security Considerations

- Never expose service role key in client-side code
- Use RLS policies to enforce data access control
- Validate all inputs in API routes before database queries
- Sanitize user inputs to prevent SQL injection
- Implement rate limiting on authentication endpoints
- Use HTTPS for all API communications
- Store sensitive data encrypted in database

