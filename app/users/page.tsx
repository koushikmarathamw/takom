"use client"

import UsersTable from "@/components/users/users-table"
import UserModal from "@/components/users/user-modal"
import type { User } from "@/lib/types"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"

export default function UsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("authToken")
    if (!token) {
      router.push("/login")
      return
    }

    fetchUsers()
  }, [router])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get<{ success: boolean; data: any[] }>("/users")
      if (response.data.success) {
        setUsers(response.data.data)
      }
    } catch (error) {
      console.error("Failed to fetch users:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = (user: User) => {
    setSelectedUser(user)
    setShowModal(true)
  }

  return (
    <main className="pt-20 pb-8 px-4 md:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Users</h1>
        <p className="text-muted-foreground mt-2">Manage admin users and moderators</p>
      </div>

      <div className="bg-card text-card-foreground rounded-lg border border-border p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <UsersTable users={users} onViewDetails={handleViewDetails} />
        )}
      </div>

      <UserModal user={selectedUser} isOpen={showModal} onClose={() => setShowModal(false)} />
    </main>
  )
}
