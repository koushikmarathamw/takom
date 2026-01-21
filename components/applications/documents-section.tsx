"use client"

import { useState, useEffect } from "react"
import type { ApplicationWithDetails } from "@/lib/types/database"
import { getStorageUrl } from "@/lib/utils/storage"

interface DocumentsSectionProps {
  documents: ApplicationWithDetails["documents"]
}

export default function DocumentsSection({ documents }: DocumentsSectionProps) {
  const [documentUrls, setDocumentUrls] = useState<Record<string, string>>({})
  const [loadingUrls, setLoadingUrls] = useState(true)

  useEffect(() => {
    async function loadUrls() {
      const urls: Record<string, string> = {}
      
      for (const doc of documents) {
        const url = await getStorageUrl(doc.file_url)
        urls[doc.id] = url
      }
      
      setDocumentUrls(urls)
      setLoadingUrls(false)
    }
    
    loadUrls()
  }, [documents])
  const documentTypeLabels: Record<string, string> = {
    mykad_front: "MyKad (Front)",
    mykad_back: "MyKad (Back)",
    sijil: "SIJIL Certificate",
  }

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "Unknown size"
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const requiredDocTypes = ["mykad_front", "mykad_back", "sijil"]

  // Group documents by type
  const documentsByType = documents.reduce(
    (acc, doc) => {
      if (!acc[doc.document_type]) {
        acc[doc.document_type] = []
      }
      acc[doc.document_type].push(doc)
      return acc
    },
    {} as Record<string, typeof documents>
  )

  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold mb-4">Documents</h2>

      {documents.length === 0 ? (
        <p className="text-muted-foreground text-center py-4">No documents uploaded</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requiredDocTypes.map((docType) => {
            const docsOfType = documentsByType[docType] || []
            const hasDocument = docsOfType.length > 0

            return (
              <div
                key={docType}
                className={`border rounded-lg p-4 ${
                  hasDocument
                    ? "border-border bg-background"
                    : "border-dashed border-muted-foreground/30 bg-muted/20"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="shrink-0">
                    <svg
                      className={`w-10 h-10 ${hasDocument ? "text-primary" : "text-muted-foreground"}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm mb-1">{documentTypeLabels[docType]}</h3>
                    {hasDocument ? (
                      <>
                        {docsOfType.map((doc) => (
                          <div key={doc.id} className="mb-2">
                            <p className="text-xs text-muted-foreground truncate" title={doc.file_name}>
                              {doc.file_name}
                            </p>
                            <p className="text-xs text-muted-foreground">{formatFileSize(doc.file_size)}</p>
                            {loadingUrls ? (
                              <span className="text-xs text-muted-foreground">Loading...</span>
                            ) : (
                              <a
                                href={documentUrls[doc.id] || doc.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                              >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                                Download
                              </a>
                            )}
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground">Not uploaded</p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Show any additional documents not in the required types */}
      {Object.keys(documentsByType).some((type) => !requiredDocTypes.includes(type)) && (
        <div className="mt-4 pt-4 border-t border-border">
          <h3 className="font-semibold text-sm mb-3">Additional Documents</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(documentsByType)
              .filter(([type]) => !requiredDocTypes.includes(type))
              .map(([type, docs]) =>
                docs.map((doc) => (
                  <div key={doc.id} className="border border-border rounded-lg p-4 bg-background">
                    <div className="flex items-start gap-3">
                      <div className="shrink-0">
                        <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm mb-1 capitalize">{type.replace(/_/g, " ")}</h3>
                        <p className="text-xs text-muted-foreground truncate" title={doc.file_name}>
                          {doc.file_name}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatFileSize(doc.file_size)}</p>
                        {loadingUrls ? (
                          <span className="text-xs text-muted-foreground">Loading...</span>
                        ) : (
                          <a
                            href={documentUrls[doc.id] || doc.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                              />
                            </svg>
                            Download
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
          </div>
        </div>
      )}
    </div>
  )
}
