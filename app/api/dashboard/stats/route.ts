import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { DashboardStats } from "@/lib/types/database"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check authentication
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all applications
    const { data: applications, error: appsError } = await supabase
      .from("applications")
      .select("status, submitted_at") as { data: Array<{ status: string; submitted_at: string | null }> | null; error: any }

    if (appsError) {
      console.error("Applications query error:", appsError)
      return NextResponse.json({ error: appsError.message }, { status: 500 })
    }

    // Calculate applications by status
    const applicationsByStatus: Record<string, number> = {}
    applications?.forEach((app) => {
      applicationsByStatus[app.status] = (applicationsByStatus[app.status] || 0) + 1
    })

    // Get total users
    const { count: totalUsers, error: usersError } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true })

    if (usersError) {
      console.error("Users count error:", usersError)
    }

    // Get users by status
    const { data: users, error: usersStatusError } = await supabase
      .from("users")
      .select("status") as { data: Array<{ status: string }> | null; error: any }

    const usersByStatus: Record<string, number> = {}
    users?.forEach((user) => {
      usersByStatus[user.status] = (usersByStatus[user.status] || 0) + 1
    })

    // Get recent submissions (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { count: recentSubmissions, error: recentError } = await supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .gte("submitted_at", thirtyDaysAgo.toISOString())
      .not("submitted_at", "is", null)

    if (recentError) {
      console.error("Recent submissions error:", recentError)
    }

    // Get approved in last 30 days
    const { count: recentApproved, error: approvedError } = await supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("status", "approved")
      .gte("reviewed_at", thirtyDaysAgo.toISOString())
      .not("reviewed_at", "is", null)

    if (approvedError) {
      console.error("Recent approved error:", approvedError)
    }

    const stats: DashboardStats = {
      totalApplications: applications?.length || 0,
      pendingReview: applicationsByStatus["pending_review"] || 0,
      approved: applicationsByStatus["approved"] || 0,
      rejected: applicationsByStatus["rejected"] || 0,
      totalUsers: totalUsers || 0,
      recentSubmissions: recentSubmissions || 0,
      applicationsByStatus,
      usersByStatus,
    }

    return NextResponse.json({ success: true, data: stats }, { status: 200 })
  } catch (error) {
    console.error("Dashboard stats API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
