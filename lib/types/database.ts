// Database types generated from Supabase schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type ApplicationStatus = 
  | 'draft' 
  | 'in_progress' 
  | 'pending_review' 
  | 'verified' 
  | 'approved' 
  | 'rejected'

export type VerificationStatus = 'pending' | 'verified' | 'rejected'

export type PropertyType = 
  | 'apartment' 
  | 'house' 
  | 'villa' 
  | 'townhouse' 
  | 'landed' 
  | 'kampung_house'

export type UserRole = 'user'

export type UserStatus = 'active' | 'inactive' | 'suspended'

export type AdminRole = 'admin' | 'moderator'

export type AdminStatus = 'active' | 'inactive'

export type DocumentType = 'mykad_front' | 'mykad_back' | 'sijil'

export type MediaType = 'image' | 'video'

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
          role: UserRole
          status: UserStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          full_name: string
          email: string
          phone_number: string
          ic_number: string
          address: string
          role?: UserRole
          status?: UserStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          phone_number?: string
          ic_number?: string
          address?: string
          role?: UserRole
          status?: UserStatus
          created_at?: string
          updated_at?: string
        }
      }

      admin_users: {
        Row: {
          id: string
          email: string
          name: string
          role: AdminRole
          status: AdminStatus
          created_at: string
          last_login: string | null
        }
        Insert: {
          id: string
          email: string
          name: string
          role: AdminRole
          status?: AdminStatus
          created_at?: string
          last_login?: string | null
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: AdminRole
          status?: AdminStatus
          created_at?: string
          last_login?: string | null
        }
      }
      applications: {
        Row: {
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
        }
        Insert: {
          id?: string
          user_id: string
          property_name: string
          property_type: PropertyType
          description?: string | null
          status?: ApplicationStatus
          verification_status?: VerificationStatus
          submitted_at?: string | null
          reviewed_at?: string | null
          rejection_reason?: string | null
          verification_remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          property_name?: string
          property_type?: PropertyType
          description?: string | null
          status?: ApplicationStatus
          verification_status?: VerificationStatus
          submitted_at?: string | null
          reviewed_at?: string | null
          rejection_reason?: string | null
          verification_remarks?: string | null
          created_at?: string
          updated_at?: string
        }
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
        Insert: {
          id?: string
          application_id: string
          size?: number | null
          floors?: number | null
          ownership_type?: string | null
          bedrooms?: number | null
          bathrooms?: number | null
          amenities?: string[]
          latitude?: number | null
          longitude?: number | null
          location_address?: string | null
          expected_capacity?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          application_id?: string
          size?: number | null
          floors?: number | null
          ownership_type?: string | null
          bedrooms?: number | null
          bathrooms?: number | null
          amenities?: string[]
          latitude?: number | null
          longitude?: number | null
          location_address?: string | null
          expected_capacity?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      documents: {
        Row: {
          id: string
          application_id: string
          document_type: DocumentType
          file_url: string
          file_name: string
          file_size: number | null
          uploaded_at: string
        }
        Insert: {
          id?: string
          application_id: string
          document_type: DocumentType
          file_url: string
          file_name: string
          file_size?: number | null
          uploaded_at?: string
        }
        Update: {
          id?: string
          application_id?: string
          document_type?: DocumentType
          file_url?: string
          file_name?: string
          file_size?: number | null
          uploaded_at?: string
        }
      }
      media: {
        Row: {
          id: string
          application_id: string
          media_type: MediaType
          file_url: string
          thumbnail_url: string | null
          file_size: number | null
          duration: number | null
          uploaded_at: string
        }
        Insert: {
          id?: string
          application_id: string
          media_type: MediaType
          file_url: string
          thumbnail_url?: string | null
          file_size?: number | null
          duration?: number | null
          uploaded_at?: string
        }
        Update: {
          id?: string
          application_id?: string
          media_type?: MediaType
          file_url?: string
          thumbnail_url?: string | null
          file_size?: number | null
          duration?: number | null
          uploaded_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Application with joined data
export interface ApplicationWithDetails {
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

// User with applications
export interface UserWithApplications {
  user: Database['public']['Tables']['users']['Row']
  applications: ApplicationWithDetails[]
  applicationCount: number
}
