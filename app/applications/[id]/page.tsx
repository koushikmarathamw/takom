"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"
import type { ApplicationWithDetails } from "@/lib/types/database"
import ApplicationDetailCard from "@/components/applications/application-detail-card"
import PropertyDetailsSection from "@/components/applications/property-details-section"
import DocumentsSection from "@/components/applications/documents-section"
import MediaGallery from "@/components/applications/media-gallery"

export default function ApplicationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [application, setApplication] = useState<ApplicationWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    fetchApplicationDetail()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id, router])

  const fetchApplicationDetail = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get<{ success: boolean; data: ApplicationWithDetails; error?: string }>(
        `/applications/${params.id}`
      )

      if (response.data.success && response.data.data) {
        setApplication(response.data.data)
      } else {
        setError(response.data.error || "Failed to load application")
      }
    } catch (err) {
      console.error("Failed to fetch application:", err)
      const error = err as { response?: { status?: number } }
      if (error.response?.status === 401) {
        localStorage.removeItem("authToken")
        router.push("/login")
      } else if (error.response?.status === 404) {
        setError("Application not found")
      } else {
        setError("Failed to load application. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async () => {
    if (!application) return

    if (!confirm("Are you sure you want to approve this application?")) {
      return
    }

    try {
      setActionLoading(true)
      const response = await apiClient.patch<{ success: boolean; error?: string }>(`/applications/${application.id}/status`, {
        status: "approved",
        verification_status: "verified",
      })

      if (response.data.success) {
        alert("Application approved successfully!")
        await fetchApplicationDetail()
      } else {
        alert("Failed to approve application: " + (response.data.error || "Unknown error"))
      }
    } catch (err) {
      console.error("Failed to approve application:", err)
      alert("Failed to approve application. Please try again.")
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!application) return

    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason")
      return
    }

    try {
      setActionLoading(true)
      const response = await apiClient.patch<{ success: boolean; error?: string }>(`/applications/${application.id}/status`, {
        status: "rejected",
        verification_status: "rejected",
        rejection_reason: rejectionReason,
      })

      if (response.data.success) {
        alert("Application rejected successfully!")
        setShowRejectModal(false)
        setRejectionReason("")
        await fetchApplicationDetail()
      } else {
        alert("Failed to reject application: " + (response.data.error || "Unknown error"))
      }
    } catch (err) {
      console.error("Failed to reject application:", err)
      alert("Failed to reject application. Please try again.")
    } finally {
      setActionLoading(false)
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

  if (error || !application) {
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
            <h2 className="text-xl font-semibold mb-2">{error || "Application not found"}</h2>
            <p className="text-muted-foreground mb-6">
              The application you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to view it.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.push("/applications")}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Back to Applications
              </button>
              <button
                onClick={fetchApplicationDetail}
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
            onClick={() => router.push("/applications")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Applications
          </button>
          <h1 className="text-3xl font-bold text-foreground">Application Details</h1>
        </div>

        {/* Action Buttons */}
        {(application.status === "pending_review" || application.status === "verified") && (
          <div className="mb-6">
            <div className="flex flex-row justify-between items-center bg-card text-card-foreground rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold mb-4">Actions</h2>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={handleApprove}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {actionLoading ? "Processing..." : "Approve"}
                </button>
                <button
                  onClick={() => setShowRejectModal(true)}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  {actionLoading ? "Processing..." : "Reject"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Application Detail Card */}
        <div className="mb-6">
          <ApplicationDetailCard application={application} />
        </div>

        {/* Rejection Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-card text-card-foreground rounded-lg border border-border p-6 max-w-md w-full">
              <h3 className="text-xl font-semibold mb-4">Reject Application</h3>
              <p className="text-muted-foreground mb-4">
                Please provide a reason for rejecting this application. This will be visible to the applicant.
              </p>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full min-h-[120px] p-3 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-primary mb-4"
                disabled={actionLoading}
              />
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowRejectModal(false)
                    setRejectionReason("")
                  }}
                  disabled={actionLoading}
                  className="px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={actionLoading || !rejectionReason.trim()}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? "Rejecting..." : "Confirm Rejection"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Owner Information */}
        {application.user && (
          <div className="mb-6">
            <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
              <h2 className="text-xl font-semibold mb-4">Owner Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="font-medium">{application.user.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{application.user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone Number</p>
                  <p className="font-medium">{application.user.phone_number}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">IC Number</p>
                  <p className="font-medium">{application.user.ic_number}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground">Address</p>
                  <p className="font-medium">{application.user.address}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {!application.user && (
          <div className="mb-6">
            <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
              <p className="text-muted-foreground text-center">Owner information unavailable</p>
            </div>
          </div>
        )}

        {/* Property Details */}
        <div className="mb-6">
          <PropertyDetailsSection propertyDetails={application.property_details} />
        </div>

        {/* Documents */}
        <div className="mb-6">
          <DocumentsSection documents={application.documents} />
        </div>

        {/* Media Gallery */}
        <div className="mb-6">
          <MediaGallery media={application.media} />
        </div>
      </div>
    </main>
  )
}
