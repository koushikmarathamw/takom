// Type definitions for the admin dashboard

export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: "admin" | "moderator" | "user"
  status: "active" | "inactive" | "suspended"
  joinedDate: string
  lastLogin: string
}

export interface Application {
  id: string
  userId: string
  userName: string
  propertyName: string
  propertyType: "apartment" | "house" | "villa" | "townhouse"
  status: "draft" | "in_progress" | "pending_review" | "approved" | "rejected"
  submittedDate: string
  verificationStatus: "pending" | "verified" | "rejected"
  location: string
  bedrooms: number
  bathrooms: number
  images: string[]
  documents: {
    myKadFront: string
    myKadBack: string
    sijil: string
  }
  rejectionReason?: string
}

export interface Report {
  id: string
  name: string
  description: string
  type: "applications" | "users" | "revenue" | "analytics"
  generatedDate: string
  generatedBy: string
  data: Record<string, unknown>
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: string
}

export interface PaginationParams {
  page: number
  limit: number
  search?: string
  sort?: string
}
