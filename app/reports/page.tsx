"use client"

import ReportCard from "@/components/reports/report-card"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"
import { exportToCSV } from "@/lib/csv-export"

interface ReportData {
  applications: any[]
  users: any[]
}

export default function ReportsPage() {
  const router = useRouter()
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [generatingReport, setGeneratingReport] = useState<string | null>(null)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    fetchReports()
  }, [router])

  const fetchReports = async () => {
    try {
      setLoading(true)
      // Fetch data from our Supabase-backed APIs
      const [applicationsResponse, usersResponse] = await Promise.all([
        apiClient.get<{ data: any[] }>("/applications"),
        apiClient.get<{ data: any[] }>("/users")
      ])
      
      setReportData({
        applications: applicationsResponse.data.data || [],
        users: usersResponse.data.data || []
      })
    } catch (error) {
      console.error("Failed to fetch reports:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateReport = async (type: string) => {
    setGeneratingReport(type)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setGeneratingReport(null)
  }

  const handleExportApplications = async () => {
    try {
      // Use our CSV export API endpoint
      window.location.href = '/api/reports/applications/csv'
    } catch (error) {
      console.error("Failed to export applications:", error)
    }
  }

  const handleExportUsers = async () => {
    try {
      // Use our CSV export API endpoint
      window.location.href = '/api/reports/users/csv'
    } catch (error) {
      console.error("Failed to export users:", error)
    }
  }

  if (loading) {
    return (
      <main className="md:ml-64 pt-20 pb-8 px-4 md:px-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </main>
    )
  }

  return (
    <main className="pt-20 pb-8 px-4 md:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground mt-2">Generate and export system reports</p>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <ReportCard
          title="Applications Report"
          description="Detailed report of all homestay applications and their status"
          dataCount={reportData?.applications.length || 0}
          loading={generatingReport === "applications"}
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
          onGenerate={() => handleGenerateReport("applications")}
          onExport={handleExportApplications}
        />

        <ReportCard
          title="Users Report"
          description="Complete list of all admin users and their account information"
          dataCount={reportData?.users.length || 0}
          loading={generatingReport === "users"}
          icon={
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v2h8v-2zM2 9a2 2 0 11 4 0 2 2 0 01-4 0z" />
            </svg>
          }
          onGenerate={() => handleGenerateReport("users")}
          onExport={handleExportUsers}
        />

        <ReportCard
          title="Analytics Report"
          description="System analytics and performance metrics"
          dataCount={0}
          loading={generatingReport === "analytics"}
          icon={
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
            </svg>
          }
          onGenerate={() => handleGenerateReport("analytics")}
          onExport={() => {}}
        />
      </div>

      {/* Recent Reports */}
      <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Recent Reports Generated</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <p className="font-medium text-foreground">Applications Report</p>
              <p className="text-sm text-muted-foreground">Generated today at 10:30 AM</p>
            </div>
            <button className="px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Download
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <p className="font-medium text-foreground">Users Report</p>
              <p className="text-sm text-muted-foreground">Generated yesterday at 2:15 PM</p>
            </div>
            <button className="px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Download
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
