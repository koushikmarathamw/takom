import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Fetch recent applications with user data
    const { data, error } = await supabase
      .from("applications")
      .select(
        `
        id,
        property_name,
        status,
        submitted_at,
        user:users!applications_user_id_fkey (
          full_name
        )
      `
      )
      .not("submitted_at", "is", null)
      .order("submitted_at", { ascending: false })
      .limit(5)

    if (error) {
      console.error("Recent applications query error:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json(
      {
        success: true,
        data: data || [],
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Recent applications API error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
