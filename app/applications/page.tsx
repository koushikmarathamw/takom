"use client"

import ApplicationsTable from "@/components/applications/applications-table"
import ApplicationModal from "@/components/applications/application-modal"
import type { Application } from "@/lib/types"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"

export default function ApplicationsPage() {
  const router = useRouter()
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    fetchApplications()
  }, [router])

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get<{ success: boolean; data: any[] }>("/applications")
      if (response.data.success) {
        setApplications(response.data.data)
      }
    } catch (error) {
      console.error("Failed to fetch applications:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = (app: Application) => {
    setSelectedApp(app)
    setShowModal(true)
  }

  return (
    <main className="pt-20 pb-8 px-4 md:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Applications</h1>
        <p className="text-muted-foreground mt-2">Manage and review homestay applications</p>
      </div>

      <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <ApplicationsTable applications={applications} onViewDetails={handleViewDetails} />
        )}
      </div>

      <ApplicationModal application={selectedApp} isOpen={showModal} onClose={() => setShowModal(false)} />
    </main>
  )
}
