/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { apiClient } from "@/lib/api-client"

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("admin@motac.com")
  const [password, setPassword] = useState("Admin@12345")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const response = await apiClient.post<{ success: boolean; data: { token: string; refreshToken: string; user: any } }>("/auth/login", {
        email,
        password,
      })

      if (response.data.success) {
        localStorage.setItem("authToken", response.data.data.token)
        localStorage.setItem("refreshToken", response.data.data.refreshToken)
        localStorage.setItem("user", JSON.stringify(response.data.data.user))
        router.push("/dashboard")
      } else {
        setError("Login failed. Please check your credentials.")
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Login failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          placeholder="admin@motac.com"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          placeholder="Enter your password"
          required
        />
      </div>

      {error && (
        <div className="p-3 bg-red-100 text-red-800 rounded-md text-sm dark:bg-red-900 dark:text-red-200">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {loading ? "Signing In..." : "Sign In"}
      </button>

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" className="rounded" />
          <span className="text-muted-foreground">Remember me</span>
        </label>
        <a href="/forgot-password" className="text-primary hover:underline">
          Forgot password?
        </a>
      </div>
    </form>
  )
}
