"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"
import type { UserWithApplications } from "@/lib/types/database"
import UserDetailCard from "@/components/users/user-detail-card"
import UserApplicationsList from "@/components/users/user-applications-list"

export default function UserDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [userData, setUserData] = useState<UserWithApplications | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    fetchUserDetail()
  }, [params.id, router])

  const fetchUserDetail = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get<{ success: boolean; data: UserWithApplications; error?: string }>(
        `/users/${params.id}`
      )

      if (response.data.success && response.data.data) {
        setUserData(response.data.data)
      } else {
        setError(response.data.error || "Failed to load user")
      }
    } catch (err: any) {
      console.error("Failed to fetch user:", err)
      if (err.response?.status === 401) {
        localStorage.removeItem("authToken")
        router.push("/login")
      } else if (err.response?.status === 404) {
        setError("User not found")
      } else {
        setError("Failed to load user. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="pt-20 pb-8 px-4 md:px-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </main>
    )
  }

  if (error || !userData) {
    return (
      <main className="pt-20 pb-8 px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-card text-card-foreground rounded-lg border border-border p-8 text-center">
            <svg
              className="w-16 h-16 text-muted-foreground mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h2 className="text-xl font-semibold mb-2">{error || "User not found"}</h2>
            <p className="text-muted-foreground mb-6">
              The user you're looking for doesn't exist or you don't have permission to view them.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.push("/users")}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Back to Users
              </button>
              <button
                onClick={fetchUserDetail}
                className="px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="pt-20 pb-8 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header with back button */}
        <div className="mb-6">
          <button
            onClick={() => router.push("/users")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Users
          </button>
          <h1 className="text-3xl font-bold text-foreground">User Details</h1>
        </div>

        {/* User Detail Card */}
        <div className="mb-6">
          <UserDetailCard user={userData.user} />
        </div>

        {/* User Applications List */}
        <div className="mb-6">
          <UserApplicationsList applications={userData.applications} userId={userData.user.id} />
        </div>
      </div>
    </main>
  )
}
