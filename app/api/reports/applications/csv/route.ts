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
    const verificationStatus = searchParams.get("verificationStatus")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Build query
    let query = supabase
      .from("applications")
      .select(
        `
        *,
        user:users!applications_user_id_fkey (
          full_name,
          email,
          phone_number,
          ic_number
        ),
        property_details (
          size,
          bedrooms,
          bathrooms,
          location_address
        )
      `
      )

    // Apply filters
    if (status) {
      query = query.eq("status", status)
    }

    if (verificationStatus) {
      query = query.eq("verification_status", verificationStatus)
    }

    if (startDate) {
      query = query.gte("submitted_at", startDate)
    }

    if (endDate) {
      query = query.lte("submitted_at", endDate)
    }

    const { data, error } = await query

    if (error) {
      console.error("Applications CSV query error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Convert to CSV
    const headers = [
      "Application ID",
      "Property Name",
      "Property Type",
      "Owner Name",
      "Email",
      "Phone",
      "IC Number",
      "Status",
      "Verification Status",
      "Submitted Date",
      "Reviewed Date",
      "Location",
      "Bedrooms",
      "Bathrooms",
      "Size (sqft)",
      "Rejection Reason",
    ]

    const rows = (data || []).map((app: any) => [
      app.id,
      app.property_name,
      app.property_type,
      app.user?.full_name || "",
      app.user?.email || "",
      app.user?.phone_number || "",
      app.user?.ic_number || "",
      app.status,
      app.verification_status,
      app.submitted_at || "",
      app.reviewed_at || "",
      app.property_details?.location_address || "",
      app.property_details?.bedrooms || "",
      app.property_details?.bathrooms || "",
      app.property_details?.size || "",
      app.rejection_reason || "",
    ])

    const csv = [
      headers.join(","),
      ...rows.map((row: any[]) =>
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
        "Content-Disposition": `attachment; filename="applications-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error("Applications CSV API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
