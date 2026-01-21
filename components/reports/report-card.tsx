"use client"

import type React from "react"

interface ReportCardProps {
  title: string
  description: string
  icon: React.ReactNode
  dataCount: number
  onGenerate: () => void
  onExport: () => void
  loading?: boolean
}

export default function ReportCard({
  title,
  description,
  icon,
  dataCount,
  onGenerate,
  onExport,
  loading = false,
}: ReportCardProps) {
  return (
    <div className="bg-card text-card-foreground rounded-lg border border-border p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 bg-primary/10 rounded-lg text-primary">{icon}</div>
        {dataCount > 0 && <span className="text-sm font-medium text-muted-foreground">{dataCount} records</span>}
      </div>

      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6">{description}</p>

      <div className="flex gap-3">
        <button
          onClick={onGenerate}
          disabled={loading}
          className="flex-1 px-4 py-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {loading ? "Generating..." : "Generate"}
        </button>
        <button
          onClick={onExport}
          disabled={dataCount === 0 || loading}
          className="flex-1 px-4 py-2 border border-input bg-background hover:bg-muted rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Export CSV
        </button>
      </div>
    </div>
  )
}
