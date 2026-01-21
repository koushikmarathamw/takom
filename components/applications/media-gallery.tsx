"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import type { ApplicationWithDetails } from "@/lib/types/database"
import { getStorageUrl } from "@/lib/utils/storage"

interface MediaGalleryProps {
  media: ApplicationWithDetails["media"]
}

export default function MediaGallery({ media }: MediaGalleryProps) {
  const [selectedMedia, setSelectedMedia] = useState<(typeof media)[0] | null>(null)
  const [imageError, setImageError] = useState<Set<string>>(new Set())
  const [mediaUrls, setMediaUrls] = useState<Record<string, { file: string; thumbnail?: string }>>({})
  const [loadingUrls, setLoadingUrls] = useState(true)

  useEffect(() => {
    async function loadUrls() {
      const urls: Record<string, { file: string; thumbnail?: string }> = {}
      
      for (const item of media) {
        const fileUrl = await getStorageUrl(item.file_url)
        const thumbnailUrl = item.thumbnail_url ? await getStorageUrl(item.thumbnail_url) : undefined
        urls[item.id] = { file: fileUrl, thumbnail: thumbnailUrl }
      }
      
      setMediaUrls(urls)
      setLoadingUrls(false)
    }
    
    loadUrls()
  }, [media])

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return ""
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "Unknown size"
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const handleImageError = (mediaId: string) => {
    setImageError((prev) => new Set(prev).add(mediaId))
  }

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold mb-4">Media Gallery</h2>

      {media.length === 0 ? (
        <p className="text-muted-foreground text-center py-4">No media uploaded</p>
      ) : loadingUrls ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="text-muted-foreground mt-2">Loading media...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {media.map((item) => {
            const urls = mediaUrls[item.id]
            const displayUrl = urls?.thumbnail || urls?.file || item.file_url
            
            return (
              <div
                key={item.id}
                className="border border-border rounded-lg overflow-hidden bg-background hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedMedia(item)}
              >
                <div className="relative aspect-video bg-muted">
                  {item.media_type === "image" && !imageError.has(item.id) ? (
                    <Image
                      src={displayUrl}
                      alt="Property media"
                      fill
                      className="object-cover"
                      onError={() => handleImageError(item.id)}
                    />
                  ) : item.media_type === "image" && imageError.has(item.id) ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg className="w-12 h-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                ) : (
                  <>
                    {urls?.thumbnail && !imageError.has(item.id) ? (
                      <Image
                        src={urls.thumbnail}
                        alt="Video thumbnail"
                        fill
                        className="object-cover"
                        onError={() => handleImageError(item.id)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-12 h-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                    {item.duration && (
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {formatDuration(item.duration)}
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="p-3">
                <p className="text-xs text-muted-foreground capitalize">{item.media_type}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(item.file_size)}</p>
              </div>
            </div>
          )})}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setSelectedMedia(null)}
        >
          <div className="relative max-w-6xl max-h-[90vh] w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedMedia(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            {selectedMedia.media_type === "image" ? (
              <div className="relative w-full h-[80vh]">
                <Image
                  src={mediaUrls[selectedMedia.id]?.file || selectedMedia.file_url}
                  alt="Property media full size"
                  fill
                  className="object-contain"
                  onError={() => handleImageError(selectedMedia.id)}
                />
              </div>
            ) : (
              <video controls className="w-full max-h-[80vh]" src={mediaUrls[selectedMedia.id]?.file || selectedMedia.file_url}>
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
