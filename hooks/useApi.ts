"use client"

import { useState, useCallback } from "react"
import type { AxiosError, AxiosRequestConfig } from "axios"
import { apiClient } from "@/lib/api-client"

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (url: string, config?: AxiosRequestConfig) => Promise<T | null>
}

export function useApi<T = unknown>(initialData: T | null = null): UseApiReturn<T> {
  const [state, setState] = useState<UseApiState<T>>({
    data: initialData,
    loading: false,
    error: null,
  })

  const execute = useCallback(async (url: string, config?: AxiosRequestConfig): Promise<T | null> => {
    setState({ data: null, loading: true, error: null })
    try {
      const response = await apiClient.get<T>(url, config)
      setState({ data: response.data, loading: false, error: null })
      return response.data
    } catch (err) {
      const error = err as AxiosError
      const errorMessage = (error.response?.data as any)?.message || error.message || "An error occurred"
      setState({ data: null, loading: false, error: errorMessage })
      return null
    }
  }, [])

  return {
    ...state,
    execute,
  }
}

export function useApiMutation<T = unknown>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const mutate = useCallback(
    async (
      url: string,
      method: "post" | "put" | "patch" | "delete" = "post",
      payload?: unknown,
      config?: AxiosRequestConfig,
    ): Promise<T | null> => {
      setState({ data: null, loading: true, error: null })
      try {
        let response
        switch (method) {
          case "post":
            response = await apiClient.post<T>(url, payload, config)
            break
          case "put":
            response = await apiClient.put<T>(url, payload, config)
            break
          case "patch":
            response = await apiClient.patch<T>(url, payload, config)
            break
          case "delete":
            response = await apiClient.delete<T>(url, config)
            break
        }
        setState({ data: response.data, loading: false, error: null })
        return response.data
      } catch (err) {
        const error = err as AxiosError
        const errorMessage = (error.response?.data as any)?.message || error.message || "An error occurred"
        setState({ data: null, loading: false, error: errorMessage })
        return null
      }
    },
    [],
  )

  return {
    ...state,
    mutate,
  }
}
