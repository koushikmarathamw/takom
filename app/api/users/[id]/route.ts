import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { UserWithApplications, ApplicationWithDetails } from "@/lib/types/database"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()

    // Check authentication
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Fetch user by ID
    const { data: userData, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .single()

    if (userError) {
      if (userError.code === "PGRST116") {
        return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
      }
      console.error("User query error:", userError)
      return NextResponse.json({ success: false, error: userError.message }, { status: 500 })
    }

    if (!userData) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    // Fetch all applications for this user
    const { data: applicationsData, error: applicationsError } = await supabase
      .from("applications")
      .select(
        `
        *,
        user:users!applications_user_id_fkey (
          id,
          full_name,
          email,
          phone_number,
          ic_number,
          address
        ),
        property_details (
          id,
          size,
          floors,
          ownership_type,
          bedrooms,
          bathrooms,
          amenities,
          latitude,
          longitude,
          location_address,
          expected_capacity
        ),
        documents (
          id,
          document_type,
          file_url,
          file_name,
          file_size,
          uploaded_at
        ),
        media (
          id,
          media_type,
          file_url,
          thumbnail_url,
          file_size,
          duration,
          uploaded_at
        )
      `
      )
      .eq("user_id", id)
      .order("created_at", { ascending: false })

    if (applicationsError) {
      console.error("Applications query error:", applicationsError)
      return NextResponse.json(
        { success: false, error: applicationsError.message },
        { status: 500 }
      )
    }

    const applications = (applicationsData || []) as ApplicationWithDetails[]

    const response: UserWithApplications = {
      user: userData,
      applications,
      applicationCount: applications.length,
    }

    return NextResponse.json(
      {
        success: true,
        data: response,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("User API error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
