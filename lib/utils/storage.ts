/**
 * Extracts the storage path from a full Supabase storage URL
 * Example: https://xxx.supabase.co/storage/v1/object/public/documents/path/file.pdf
 * Returns: path/file.pdf
 */
export function extractStoragePath(url: string): string | null {
  if (!url) return null
  
  try {
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split("/")
    
    // Find the bucket name and extract everything after it
    const publicIndex = pathParts.indexOf("public")
    if (publicIndex !== -1 && publicIndex < pathParts.length - 1) {
      // Skip 'public' and bucket name, get the rest
      return pathParts.slice(publicIndex + 2).join("/")
    }
    
    return null
  } catch {
    return null
  }
}

/**
 * Gets the bucket name from a Supabase storage URL
 */
export function extractBucketName(url: string): string | null {
  if (!url) return null
  
  try {
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split("/")
    
    const publicIndex = pathParts.indexOf("public")
    if (publicIndex !== -1 && publicIndex < pathParts.length - 1) {
      return pathParts[publicIndex + 1]
    }
    
    return null
  } catch {
    return null
  }
}

/**
 * Generates a signed URL for a private storage file
 */
export async function getSignedUrl(
  fileUrl: string,
  expiresIn: number = 3600
): Promise<string | null> {
  const path = extractStoragePath(fileUrl)
  const bucket = extractBucketName(fileUrl)
  
  if (!path || !bucket) {
    console.error("Could not extract path or bucket from URL:", fileUrl)
    return null
  }

  try {
    const response = await fetch("/api/storage/signed-url", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ path, bucket, expiresIn }),
    })

    const result = await response.json()
    
    if (result.success && result.data?.signedUrl) {
      return result.data.signedUrl
    }
    
    console.error("Failed to get signed URL:", result.error)
    return null
  } catch (error) {
    console.error("Error getting signed URL:", error)
    return null
  }
}

/**
 * Checks if a URL is for a public bucket (images, videos)
 */
export function isPublicBucket(url: string): boolean {
  const bucket = extractBucketName(url)
  return bucket === "images" || bucket === "videos"
}

/**
 * Gets the appropriate URL for a storage file
 * - Returns the original URL for public buckets
 * - Returns a signed URL for private buckets
 */
export async function getStorageUrl(fileUrl: string): Promise<string> {
  if (!fileUrl) return ""
  
  // If it's a public bucket, return the URL as-is
  if (isPublicBucket(fileUrl)) {
    return fileUrl
  }
  
  // For private buckets, get a signed URL
  const signedUrl = await getSignedUrl(fileUrl)
  return signedUrl || fileUrl
}
