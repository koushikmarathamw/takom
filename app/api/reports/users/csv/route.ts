import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const searchParams = request.nextUrl.searchParams

    // Check authentication
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Parse query parameters
    const status = searchParams.get("status")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Build query
    let query = supabase.from("users").select("*")

    // Apply filters
    if (status) {
      query = query.eq("status", status)
    }

    if (startDate) {
      query = query.gte("created_at", startDate)
    }

    if (endDate) {
      query = query.lte("created_at", endDate)
    }

    const { data, error } = await query

    if (error) {
      console.error("Users CSV query error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Get application count for each user
    const usersWithAppCount = await Promise.all(
      (data || []).map(async (user: any) => {
        const { count } = await supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)

        return {
          ...user,
          applicationCount: count || 0,
        }
      })
    )

    // Convert to CSV
    const headers = [
      "User ID",
      "Full Name",
      "Email",
      "Phone Number",
      "IC Number",
      "Address",
      "Status",
      "Application Count",
      "Registered Date",
    ]

    const rows = usersWithAppCount.map((user) => [
      user.id,
      user.full_name,
      user.email,
      user.phone_number,
      user.ic_number,
      user.address,
      user.status,
      user.applicationCount,
      user.created_at,
    ])

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((cell) => {
          const value = String(cell)
          if (value.includes(",") || value.includes('"') || value.includes("\n")) {
            return `"${value.replace(/"/g, '""')}"`
          }
          return value
        }).join(",")
      ),
    ].join("\n")

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="users-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error("Users CSV API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
