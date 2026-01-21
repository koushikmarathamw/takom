"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Sidebar from "./sidebar"
import Header from "./header"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)

  // Don't show layout for auth pages
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/forgot-password")

  useEffect(() => {
    if (!isAuthPage) {
      const token = localStorage.getItem("authToken")
      if (!token) {
        router.push("/login")
      } else {
        setLoading(false)
      }
    } else {
      setLoading(false)
    }
  }, [router, isAuthPage])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <>
      <Sidebar />
      <Header />
      <main className="ml-0 md:ml-64 pt-16 pb-8 px-4 md:px-8 min-h-screen bg-background">{children}</main>
    </>
  )
}
