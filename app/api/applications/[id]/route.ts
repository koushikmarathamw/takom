import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApplicationWithDetails } from "@/lib/types/database"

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

    // Fetch application with all related data
    const { data, error } = await supabase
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
      .eq("id", id)
      .single()

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { success: false, error: "Application not found" },
          { status: 404 }
        )
      }
      console.error("Application query error:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: "Application not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: data as ApplicationWithDetails,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Application API error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
