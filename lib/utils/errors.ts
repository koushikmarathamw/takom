// Error handling utilities for API routes

import { NextResponse } from 'next/server'

export interface ErrorResponse {
  error: string
  message?: string
  code?: string
  details?: Record<string, any>
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public details?: Record<string, any>
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function createErrorResponse(
  error: unknown,
  defaultMessage = 'Internal server error'
): NextResponse<ErrorResponse> {
  console.error('API Error:', error)

  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        details: error.details,
      },
      { status: error.statusCode }
    )
  }

  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: error.message || defaultMessage,
      },
      { status: 500 }
    )
  }

  return NextResponse.json(
    {
      error: defaultMessage,
    },
    { status: 500 }
  )
}

export function createValidationError(
  message: string,
  details?: Record<string, any>
): ApiError {
  return new ApiError(400, message, 'VALIDATION_ERROR', details)
}

export function createAuthError(message = 'Unauthorized'): ApiError {
  return new ApiError(401, message, 'AUTH_ERROR')
}

export function createForbiddenError(message = 'Forbidden'): ApiError {
  return new ApiError(403, message, 'FORBIDDEN_ERROR')
}

export function createNotFoundError(message = 'Resource not found'): ApiError {
  return new ApiError(404, message, 'NOT_FOUND_ERROR')
}

export function createConflictError(message: string): ApiError {
  return new ApiError(409, message, 'CONFLICT_ERROR')
}

// Validation helpers
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function validateRequired(
  value: unknown,
  fieldName: string
): asserts value is NonNullable<typeof value> {
  if (value === null || value === undefined || value === '') {
    throw createValidationError(`${fieldName} is required`)
  }
}

export function validateEmail(email: string): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    throw createValidationError('Invalid email format')
  }
}

export function validateUUID(id: string, fieldName = 'ID'): void {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!uuidRegex.test(id)) {
    throw createValidationError(`Invalid ${fieldName} format`)
  }
}

export function validateEnum<T extends string>(
  value: string,
  allowedValues: readonly T[],
  fieldName: string
): asserts value is T {
  if (!allowedValues.includes(value as T)) {
    throw createValidationError(
      `Invalid ${fieldName}. Allowed values: ${allowedValues.join(', ')}`
    )
  }
}

export function validatePositiveInteger(
  value: number,
  fieldName: string
): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw createValidationError(`${fieldName} must be a positive integer`)
  }
}

export function validateDateRange(
  startDate?: string,
  endDate?: string
): void {
  if (startDate && endDate) {
    const start = new Date(startDate)
    const end = new Date(endDate)
    
    if (isNaN(start.getTime())) {
      throw createValidationError('Invalid start date format')
    }
    
    if (isNaN(end.getTime())) {
      throw createValidationError('Invalid end date format')
    }
    
    if (start > end) {
      throw createValidationError('Start date must be before end date')
    }
  }
}
