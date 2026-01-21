"use client"

import type { Application } from "@/lib/types"

interface ApplicationModalProps {
  application: Application | null
  isOpen: boolean
  onClose: () => void
}

export default function ApplicationModal({ application, isOpen, onClose }: ApplicationModalProps) {
  if (!isOpen || !application) return null

  const statusBadgeClass: Record<string, string> = {
    draft: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-secondary/10 text-secondary",
    in_progress: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary",
    pending_review:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    approved:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  const verificationBadgeClass: Record<string, string> = {
    pending:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    verified:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border">
        {/* Header */}
        <div className="sticky top-0 border-b border-border p-6 flex items-center justify-between bg-card">
          <h2 className="text-xl font-bold text-foreground">Application Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Property Info */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Property Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Property Name</p>
                <p className="font-medium text-foreground">{application.propertyName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Property Type</p>
                <p className="font-medium text-foreground capitalize">{application.propertyType}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Location</p>
                <p className="font-medium text-foreground">{application.location}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Bedrooms & Bathrooms</p>
                <p className="font-medium text-foreground">
                  {application.bedrooms} Beds / {application.bathrooms} Baths
                </p>
              </div>
            </div>
          </div>

          {/* Owner Info */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Owner Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Owner Name</p>
                <p className="font-medium text-foreground">{application.userName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">User ID</p>
                <p className="font-medium text-foreground">{application.userId}</p>
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Status Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Application Status</p>
                <span className={statusBadgeClass[application.status]}>
                  {application.status.replace(/_/g, " ").toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Verification Status</p>
                <span className={verificationBadgeClass[application.verificationStatus]}>
                  {application.verificationStatus.toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Submitted Date</p>
                <p className="font-medium text-foreground">{application.submittedDate}</p>
              </div>
            </div>
          </div>

          {/* Rejection Reason */}
          {application.rejectionReason && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 rounded-lg">
              <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-1">Rejection Reason</p>
              <p className="text-sm text-red-700 dark:text-red-300">{application.rejectionReason}</p>
            </div>
          )}

          {/* Documents */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Uploaded Documents</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-border rounded-lg overflow-hidden">
                <div className="aspect-video bg-muted flex items-center justify-center">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div className="p-3 border-t border-border">
                  <p className="text-xs font-medium text-foreground">MyKad Front</p>
                </div>
              </div>

              <div className="border border-border rounded-lg overflow-hidden">
                <div className="aspect-video bg-muted flex items-center justify-center">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div className="p-3 border-t border-border">
                  <p className="text-xs font-medium text-foreground">MyKad Back</p>
                </div>
              </div>

              <div className="border border-border rounded-lg overflow-hidden">
                <div className="aspect-video bg-muted flex items-center justify-center">
                  <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div className="p-3 border-t border-border">
                  <p className="text-xs font-medium text-foreground">SIJIL Document</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-border">
            {application.status === "pending_review" && (
              <>
                <button className="flex-1 px-4 py-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  Approve
                </button>
                <button className="flex-1 px-4 py-2 border border-destructive text-destructive rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 hover:bg-destructive/10">
                  Reject
                </button>
              </>
            )}
            {application.status === "rejected" && (
              <button className="flex-1 px-4 py-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90">
                Request Resubmission
              </button>
            )}
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
