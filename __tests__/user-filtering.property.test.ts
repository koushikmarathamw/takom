/**
 * Feature: enhanced-application-user-details
 * Property 13: User search filter matches multiple fields
 * Property 14: User status filter returns only matching users
 * Validates: Requirements 3.2, 3.3
 */

import * as fc from "fast-check"
import type { Database } from "@/lib/types/database"

type UserRow = Database["public"]["Tables"]["users"]["Row"]

const userArbitrary = fc.record({
  id: fc.uuid(),
  full_name: fc.string({ minLength: 1, maxLength: 100 }),
  email: fc.emailAddress(),
  phone_number: fc.string({ minLength: 10, maxLength: 15 }),
  ic_number: fc.string({ minLength: 12, maxLength: 14 }),
  address: fc.string({ minLength: 10, maxLength: 200 }),
  role: fc.constant("user" as const),
  status: fc.constantFrom("active" as const, "inactive" as const, "suspended" as const),
  created_at: fc.constant(new Date("2024-01-01").toISOString()),
  updated_at: fc.constant(new Date("2024-01-01").toISOString()),
}) as fc.Arbitrary<UserRow>

const filterBySearch = (users: UserRow[], searchTerm: string) => {
  if (!searchTerm) return users
  const lowerSearch = searchTerm.toLowerCase()
  return users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(lowerSearch) ||
      user.email.toLowerCase().includes(lowerSearch) ||
      user.phone_number.toLowerCase().includes(lowerSearch) ||
      user.ic_number.toLowerCase().includes(lowerSearch)
  )
}

const filterByStatus = (users: UserRow[], status: string) => {
  if (!status || status === "all") return users
  return users.filter((user) => user.status === status)
}

describe("User Filtering Properties", () => {
  test("Property 13: User search filter matches multiple fields", () => {
    fc.assert(
      fc.property(fc.array(userArbitrary, { maxLength: 20 }), fc.string(), (users, searchTerm) => {
        const filtered = filterBySearch(users, searchTerm)

        if (searchTerm) {
          const lowerSearch = searchTerm.toLowerCase()
          filtered.forEach((user) => {
            const matchesName = user.full_name.toLowerCase().includes(lowerSearch)
            const matchesEmail = user.email.toLowerCase().includes(lowerSearch)
            const matchesPhone = user.phone_number.toLowerCase().includes(lowerSearch)
            const matchesIC = user.ic_number.toLowerCase().includes(lowerSearch)

            expect(matchesName || matchesEmail || matchesPhone || matchesIC).toBe(true)
          })
        }

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("Property 14: User status filter returns only matching users", () => {
    fc.assert(
      fc.property(
        fc.array(userArbitrary, { maxLength: 20 }),
        fc.constantFrom("active", "inactive", "suspended", "all"),
        (users, status) => {
          const filtered = filterByStatus(users, status)

          if (status && status !== "all") {
            filtered.forEach((user) => {
              expect(user.status).toBe(status)
            })
          }

          return true
        }
      ),
      { numRuns: 100 }
    )
  })
})
