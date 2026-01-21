import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { PaginatedResponse } from "@/lib/types/database"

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
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const status = searchParams.get("status")
    const search = searchParams.get("search")
    const sortBy = searchParams.get("sortBy") || "created_at"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build query
    let query = supabase
      .from("users")
      .select("*", { count: "exact" })

    // Apply filters
    if (status) {
      query = query.eq("status", status)
    }

    if (search) {
      query = query.or(
        `full_name.ilike.%${search}%,email.ilike.%${search}%,phone_number.ilike.%${search}%,ic_number.ilike.%${search}%`
      )
    }

    // Apply sorting
    const validSortColumns = ["created_at", "full_name", "email"]
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : "created_at"
    query = query.order(sortColumn, { ascending: sortOrder === "asc" })

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      console.error("Users query error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Get application count for each user
    const usersWithAppCount = await Promise.all(
      (data || []).map(async (user: any) => {
        const { count: appCount } = await supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)

        return {
          ...user,
          applicationCount: appCount || 0,
        }
      })
    )

    // Transform data to match frontend User type
    const transformedData = usersWithAppCount.map((user: any) => ({
      id: user.id,
      name: user.full_name,
      email: user.email,
      phone: user.phone_number,
      role: user.role,
      status: user.status,
      joinedDate: new Date(user.created_at).toLocaleDateString(),
      lastLogin: user.updated_at ? new Date(user.updated_at).toLocaleDateString() : "Never",
    }))

    // Return in the format expected by the frontend
    return NextResponse.json(
      {
        success: true,
        data: transformedData,
        total: count || 0,
        page,
        limit,
        totalPages: Math.ceil((count || 0) / limit),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Users API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
