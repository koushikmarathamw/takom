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
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const status = searchParams.get("status")
    const verificationStatus = searchParams.get("verificationStatus")
    const search = searchParams.get("search")
    const sortBy = searchParams.get("sortBy") || "created_at"
    const sortOrder = searchParams.get("sortOrder") || "desc"

    // Build query
    let query = supabase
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
          file_size
        ),
        media (
          id,
          media_type,
          file_url,
          thumbnail_url,
          file_size,
          duration
        )
      `,
        { count: "exact" }
      )

    // Apply filters
    if (status) {
      query = query.eq("status", status)
    }

    if (verificationStatus) {
      query = query.eq("verification_status", verificationStatus)
    }

    if (search) {
      query = query.or(
        `property_name.ilike.%${search}%,user.full_name.ilike.%${search}%`
      )
    }

    // Apply sorting
    const validSortColumns = ["created_at", "submitted_at", "property_name", "status"]
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : "created_at"
    query = query.order(sortColumn, { ascending: sortOrder === "asc" })

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      console.error("Applications query error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform data to match frontend Application type
    const transformedData = (data || []).map((app) => {
      const appData = app as Record<string, unknown>
      const user = appData.user as Record<string, unknown> | null
      const propertyDetails = appData.property_details as Record<string, unknown> | null
      const media = appData.media as Array<Record<string, unknown>> | null
      const documents = appData.documents as Array<Record<string, unknown>> | null

      return {
        id: appData.id as string,
        userId: appData.user_id as string,
        userName: user?.full_name as string || "Unknown",
        propertyName: appData.property_name as string,
        propertyType: appData.property_type as string,
        status: appData.status as string,
        submittedDate: appData.submitted_at ? new Date(appData.submitted_at as string).toLocaleDateString() : "Not submitted",
        verificationStatus: appData.verification_status as string,
        location: propertyDetails?.location_address as string || "Not provided",
        bedrooms: propertyDetails?.bedrooms as number || 0,
        bathrooms: propertyDetails?.bathrooms as number || 0,
        images: media?.filter((m) => m.media_type === "image").map((m) => m.file_url as string) || [],
        documents: {
          myKadFront: documents?.find((d) => d.document_type === "mykad_front")?.file_url as string || "",
          myKadBack: documents?.find((d) => d.document_type === "mykad_back")?.file_url as string || "",
          sijil: documents?.find((d) => d.document_type === "sijil")?.file_url as string || "",
        },
        rejectionReason: appData.rejection_reason as string | undefined,
      }
    })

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
    console.error("Applications API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
