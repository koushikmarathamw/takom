import Link from "next/link"
import type { ApplicationWithDetails } from "@/lib/types/database"
import { format } from "date-fns"

interface UserApplicationsListProps {
  applications: ApplicationWithDetails[]
  userId: string
}

export default function UserApplicationsList({ applications, userId }: UserApplicationsListProps) {
  const statusColors: Record<string, string> = {
    draft: "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-secondary/10 text-secondary",
    in_progress:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary",
    pending_review:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    verified:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    approved:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  const verificationStatusColors: Record<string, string> = {
    pending:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    verified:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected:
      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Not submitted"
    try {
      return format(new Date(dateString), "PPP")
    } catch {
      return "Invalid date"
    }
  }

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Applications</h2>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary">
          {applications.length} {applications.length === 1 ? "Application" : "Applications"}
        </span>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-8">
          <svg
            className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <p className="text-muted-foreground">No applications submitted</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {applications.map((app) => (
            <Link
              key={app.id}
              href={`/applications/${app.id}`}
              className="border border-border rounded-lg p-4 bg-background hover:shadow-md transition-shadow"
            >
              <h3 className="font-semibold text-foreground mb-2">{app.property_name}</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">Property Type</p>
                  <p className="text-sm capitalize">{app.property_type.replace(/_/g, " ")}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={statusColors[app.status]}>{app.status.replace(/_/g, " ").toUpperCase()}</span>
                  <span className={verificationStatusColors[app.verification_status]}>
                    {app.verification_status.toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Submitted</p>
                  <p className="text-sm">{formatDate(app.submitted_at)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
