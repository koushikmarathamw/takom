import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { STORAGE_BUCKETS, type BucketName } from "@/lib/supabase/storage"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Check authentication
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const bucket = formData.get("bucket") as BucketName
    const path = formData.get("path") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (!bucket || !STORAGE_BUCKETS[bucket]) {
      return NextResponse.json({ error: "Invalid bucket" }, { status: 400 })
    }

    if (!path) {
      return NextResponse.json({ error: "No path provided" }, { status: 400 })
    }

    const bucketConfig = STORAGE_BUCKETS[bucket]

    // Validate file type
    if (!bucketConfig.allowedMimeTypes.includes(file.type)) {
      return NextResponse.json(
        {
          error: `Invalid file type. Allowed types: ${bucketConfig.allowedMimeTypes.join(", ")}`,
        },
        { status: 400 }
      )
    }

    // Validate file size
    if (file.size > bucketConfig.fileSizeLimit) {
      return NextResponse.json(
        {
          error: `File size exceeds limit of ${bucketConfig.fileSizeLimit / (1024 * 1024)}MB`,
        },
        { status: 400 }
      )
    }

    // Upload file
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      })

    if (error) {
      console.error("File upload error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path)

    return NextResponse.json(
      {
        success: true,
        data: {
          url: publicUrl,
          path: data.path,
          bucket,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Upload API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
