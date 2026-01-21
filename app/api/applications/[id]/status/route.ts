import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { ApplicationStatus, VerificationStatus, Database } from "@/lib/types/database"

type ApplicationUpdate = Database['public']['Tables']['applications']['Update']

// Valid status transitions
const VALID_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  draft: ['in_progress'],
  in_progress: ['pending_review'],
  pending_review: ['verified', 'approved', 'rejected'], // Allow direct approval
  verified: ['approved', 'rejected'],
  approved: [],
  rejected: ['in_progress'], // Allow resubmission
}

function isValidTransition(currentStatus: ApplicationStatus, newStatus: ApplicationStatus): boolean {
  return VALID_TRANSITIONS[currentStatus]?.includes(newStatus) || false
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()

    // Check authentication
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { status, rejection_reason, verification_status, verification_remarks } = body

    // Get current application
    const { data: currentApp, error: fetchError } = await supabase
      .from("applications")
      .select("status")
      .eq("id", id)
      .single<{ status: string }>()

    if (fetchError || !currentApp) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    // Build update object - using Partial to avoid type issues
    const updateData: Partial<Database['public']['Tables']['applications']['Row']> = {
      updated_at: new Date().toISOString(),
    }

    // Validate status transition if status is being updated
    if (status) {
      const currentStatus = currentApp.status as ApplicationStatus
      if (!isValidTransition(currentStatus, status)) {
        return NextResponse.json(
          {
            error: `Invalid status transition from ${currentStatus} to ${status}`,
          },
          { status: 400 }
        )
      }
      updateData.status = status

      // Set reviewed_at for approved/rejected statuses
      if (status === 'approved' || status === 'rejected') {
        updateData.reviewed_at = new Date().toISOString()
      }
    }

    if (rejection_reason !== undefined) {
      updateData.rejection_reason = rejection_reason
    }

    if (verification_status !== undefined) {
      updateData.verification_status = verification_status
    }

    if (verification_remarks !== undefined) {
      updateData.verification_remarks = verification_remarks
    }

    // Update application
    // Note: Using type casting to work around Supabase's strict type inference
    const client = supabase as any
    const { data, error } = await client
      .from("applications")
      .update(updateData)
      .eq("id", id)
      .select()
      .single()

    if (error) {
      console.error("Application update error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data }, { status: 200 })
  } catch (error) {
    console.error("Application status update API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
