"use client"

import Link from "next/link"
import type { Application } from "@/lib/types"
import { useState } from "react"

interface ApplicationsTableProps {
  applications: Application[]
  onViewDetails: (app: Application) => void
}

export default function ApplicationsTable({ applications, onViewDetails }: ApplicationsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredApplications = applications.filter(
    (app) =>
      app.propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.userName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const statusColors: Record<string, string> = {
    draft: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-secondary/10 text-secondary",
    in_progress: "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary",
    pending_review:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
    approved:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    rejected:
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  }

  return (
    <div>
      {/* Search Bar */}
      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search by property name or owner..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button className="px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-semibold text-foreground text-sm">Property Name</th>
              <th className="text-left py-3 px-4 font-semibold text-foreground text-sm hidden md:table-cell">Owner</th>
              <th className="text-left py-3 px-4 font-semibold text-foreground text-sm hidden lg:table-cell">Type</th>
              <th className="text-left py-3 px-4 font-semibold text-foreground text-sm">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-foreground text-sm hidden sm:table-cell">Date</th>
              <th className="text-center py-3 px-4 font-semibold text-foreground text-sm">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredApplications.map((app) => (
              <tr key={app.id} className="border-b border-border hover:bg-muted transition-colors">
                <td className="py-4 px-4">
                  <p className="font-medium text-foreground">{app.propertyName}</p>
                  <p className="text-sm text-muted-foreground md:hidden">{app.userName}</p>
                </td>
                <td className="py-4 px-4 text-foreground hidden md:table-cell">{app.userName}</td>
                <td className="py-4 px-4 text-foreground hidden lg:table-cell capitalize">{app.propertyType}</td>
                <td className="py-4 px-4">
                  <span className={statusColors[app.status]}>{app.status.replace(/_/g, " ").toUpperCase()}</span>
                </td>
                <td className="py-4 px-4 text-foreground hidden sm:table-cell text-sm">{app.submittedDate}</td>
                <td className="py-4 px-4">
                  <div className="flex justify-center">
                    <Link
                      href={`/applications/${app.id}`}
                      className="px-3 py-1 text-sm hover:bg-muted rounded-lg transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredApplications.length === 0 && (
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
          <p className="text-muted-foreground">No applications found</p>
        </div>
      )}
    </div>
  )
}
