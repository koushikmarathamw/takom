"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import StatCard from "@/components/dashboard/stat-card"
import { apiClient } from "@/lib/api-client"
import type { DashboardStats } from "@/lib/types/database"

interface RecentApplication {
  id: string
  property_name: string
  status: string
  submitted_at: string | null
  user: {
    full_name: string
  }
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentApps, setRecentApps] = useState<RecentApplication[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch stats
        const statsResponse = await apiClient.get<{ success: boolean; data: DashboardStats }>("/dashboard/stats")
        if (statsResponse.data.success) {
          setStats(statsResponse.data.data)
        }

        // Fetch recent applications
        const dashboardAppsResponse = await apiClient.get<{ success: boolean; data: RecentApplication[] }>(
          "/dashboard/recent-applications"
        )
        if (dashboardAppsResponse.data.success) {
          setRecentApps(dashboardAppsResponse.data.data)
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const totalApps = stats?.totalApplications || 0
  const approved = stats?.approved || 0
  const pending = stats?.pendingReview || 0
  const rejected = stats?.rejected || 0

  const approvedPercent = totalApps > 0 ? ((approved / totalApps) * 100).toFixed(1) : "0"
  const pendingPercent = totalApps > 0 ? ((pending / totalApps) * 100).toFixed(1) : "0"
  const rejectedPercent = totalApps > 0 ? ((rejected / totalApps) * 100).toFixed(1) : "0"

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome to Homestay SIJIL Admin Panel</p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <StatCard
          label="Total Applications"
          value={totalApps}
          color="primary"
          icon={
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path
                fillRule="evenodd"
                d="M4 5a2 2 0 012-2 1 1 0 000-2H2a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2h-2a1 1 0 000 2 2 2 0 012 2v10H4V5z"
                clipRule="evenodd"
              />
            </svg>
          }
        />
        <StatCard
          label="Approved"
          value={approved}
          color="secondary"
          icon={
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          }
        />
        <StatCard
          label="Pending Review"
          value={pending}
          color="accent"
          icon={
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z"
                clipRule="evenodd"
              />
            </svg>
          }
        />
        <StatCard
          label="Rejected"
          value={rejected}
          color="destructive"
          icon={
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          }
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 bg-card text-card-foreground rounded-lg border border-border p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Applications</h2>
            <Link
              href="/applications"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentApps.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No applications yet</p>
            ) : (
              recentApps.map((app) => {
                const statusColors: Record<string, string> = {
                  draft: "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300",
                  pending_review: "bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-300",
                  approved: "bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-300",
                  rejected: "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-300",
                }

                const statusLabels: Record<string, string> = {
                  draft: "Draft",
                  pending_review: "Pending Review",
                  approved: "Approved",
                  rejected: "Rejected",
                }

                return (
                  <Link
                    key={app.id}
                    href={`/applications/${app.id}`}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg gap-3 hover:bg-muted/80 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{app.property_name}</p>
                        <p className="text-sm text-muted-foreground truncate">{app.user.full_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 ml-4 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${
                          statusColors[app.status] || statusColors.draft
                        }`}
                      >
                        {statusLabels[app.status] || app.status}
                      </span>
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>

        <div className="bg-card text-card-foreground rounded-lg border border-border p-4 md:p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Status Overview</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Approved</span>
                <span className="font-semibold text-foreground">{approvedPercent}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${approvedPercent}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Pending</span>
                <span className="font-semibold text-foreground">{pendingPercent}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${pendingPercent}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Rejected</span>
                <span className="font-semibold text-foreground">{rejectedPercent}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-red-500 h-2 rounded-full" style={{ width: `${rejectedPercent}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
