import type { ApplicationWithDetails } from "@/lib/types/database"
import { format } from "date-fns"

interface ApplicationDetailCardProps {
  application: ApplicationWithDetails
}

export default function ApplicationDetailCard({ application }: ApplicationDetailCardProps) {
  const statusColors: Record<string, string> = {
    draft: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-secondary/10 text-secondary",
    in_progress: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary",
    pending_review:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    verified:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    approved:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  const verificationStatusColors: Record<string, string> = {
    pending:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    verified:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not available"
    try {
      return format(new Date(dateString), "PPP")
    } catch {
      return "Invalid date"
    }
  }

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-foreground mb-2">{application.property_name}</h2>
        <div className="flex flex-wrap gap-2">
          <span className={statusColors[application.status]}>
            {application.status.replace(/_/g, " ").toUpperCase()}
          </span>
          <span className={verificationStatusColors[application.verification_status]}>
            Verification: {application.verification_status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-muted-foreground">Property Type</p>
          <p className="font-medium capitalize">{application.property_type.replace(/_/g, " ")}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Application ID</p>
          <p className="font-medium font-mono text-xs">{application.id}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Submitted Date</p>
          <p className="font-medium">{formatDate(application.submitted_at)}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Reviewed Date</p>
          <p className="font-medium">{formatDate(application.reviewed_at)}</p>
        </div>
      </div>

      {application.description && (
        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-1">Description</p>
          <p className="text-foreground">{application.description}</p>
        </div>
      )}

      {application.rejection_reason && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
          <p className="text-sm font-semibold text-red-800 dark:text-red-200 mb-1">Rejection Reason</p>
          <p className="text-red-700 dark:text-red-300">{application.rejection_reason}</p>
        </div>
      )}

      {application.verification_remarks && (
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
          <p className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-1">Verification Remarks</p>
          <p className="text-blue-700 dark:text-blue-300">{application.verification_remarks}</p>
        </div>
      )}
    </div>
  )
}
