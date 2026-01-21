// Supabase Storage configuration and helpers
import { createClient } from './client'

export const STORAGE_BUCKETS = {
  documents: {
    name: 'documents',
    public: false,
    fileSizeLimit: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'application/pdf'] as string[]
  },
  images: {
    name: 'images',
    public: true,
    fileSizeLimit: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png'] as string[]
  },
  videos: {
    name: 'videos',
    public: true,
    fileSizeLimit: 100 * 1024 * 1024, // 100MB
    allowedMimeTypes: ['video/mp4', 'video/quicktime'] as string[]
  }
} as const

export type BucketName = keyof typeof STORAGE_BUCKETS

export interface UploadResult {
  url: string
  error: string | null
}

export async function uploadFile(
  bucket: BucketName,
  path: string,
  file: File
): Promise<UploadResult> {
  const supabase = createClient()
  
  // Validate file type
  const bucketConfig = STORAGE_BUCKETS[bucket]
  if (!bucketConfig.allowedMimeTypes.includes(file.type)) {
    return {
      url: '',
      error: `Invalid file type. Allowed types: ${bucketConfig.allowedMimeTypes.join(', ')}`
    }
  }
  
  // Validate file size
  if (file.size > bucketConfig.fileSizeLimit) {
    return {
      url: '',
      error: `File size exceeds limit of ${bucketConfig.fileSizeLimit / (1024 * 1024)}MB`
    }
  }
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false
    })
  
  if (error) {
    return { url: '', error: error.message }
  }
  
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path)
  
  return { url: publicUrl, error: null }
}

export async function deleteFile(
  bucket: BucketName,
  path: string
): Promise<{ error: string | null }> {
  const supabase = createClient()
  
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path])
  
  if (error) {
    return { error: error.message }
  }
  
  return { error: null }
}

export function getPublicUrl(bucket: BucketName, path: string): string {
  const supabase = createClient()
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)
  
  return data.publicUrl
}
