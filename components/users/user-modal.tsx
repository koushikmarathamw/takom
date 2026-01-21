"use client"

import type { User } from "@/lib/types"

interface UserModalProps {
  user: User | null
  isOpen: boolean
  onClose: () => void
}

export default function UserModal({ user, isOpen, onClose }: UserModalProps) {
  if (!isOpen || !user) return null

  const roleBadgeClass: Record<string, string> = {
    admin: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary",
    moderator:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-secondary/10 text-secondary",
    user: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-secondary/10 text-secondary",
  }

  const statusBadgeClass: Record<string, string> = {
    active:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    inactive:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    suspended:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto border border-border">
        {/* Header */}
        <div className="sticky top-0 border-b border-border p-6 flex items-center justify-between bg-card">
          <h2 className="text-xl font-bold text-foreground">User Details</h2>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <svg className="w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Profile */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-primary">{user.name[0]}</span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">{user.name}</h3>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>

          {/* Personal Info */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Personal Information</h4>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium text-foreground">{user.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium text-foreground text-sm">{user.email}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-medium text-foreground">{user.phone}</span>
              </div>
            </div>
          </div>

          {/* Account Info */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Account Information</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-muted-foreground">Role</span>
                <span className={roleBadgeClass[user.role]}>
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-muted-foreground">Status</span>
                <span className={statusBadgeClass[user.status]}>
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Joined Date</span>
                <span className="font-medium text-foreground">{user.joinedDate}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Last Login</span>
                <span className="font-medium text-foreground">{user.lastLogin}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-border">
            {user.status !== "suspended" && (
              <button className="flex-1 px-4 py-2 border border-destructive text-destructive rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 hover:bg-destructive/10">
                Suspend User
              </button>
            )}
            {user.status === "suspended" && (
              <button className="flex-1 px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors">
                Reactivate User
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
