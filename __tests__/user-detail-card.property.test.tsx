/**
 * Feature: enhanced-application-user-details, Property 15: User detail page displays all user fields
 * Validates: Requirements 4.2
 */

import * as fc from "fast-check"
import { render } from "@testing-library/react"
import UserDetailCard from "@/components/users/user-detail-card"
import type { Database } from "@/lib/types/database"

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
}) as fc.Arbitrary<Database["public"]["Tables"]["users"]["Row"]>

describe("User Detail Card Rendering", () => {
  test("all user fields are displayed", () => {
    fc.assert(
      fc.property(userArbitrary, (user) => {
        const { container } = render(<UserDetailCard user={user} />)

        expect(container.textContent).toContain(user.full_name)
        expect(container.textContent).toContain(user.email)
        expect(container.textContent).toContain(user.phone_number)
        expect(container.textContent).toContain(user.ic_number)
        expect(container.textContent).toContain(user.address)

        return true
      }),
      { numRuns: 100 }
    )
  })

  test("role and status badges are displayed", () => {
    fc.assert(
      fc.property(userArbitrary, (user) => {
        const { container } = render(<UserDetailCard user={user} />)

        expect(container.textContent).toContain(user.role.charAt(0).toUpperCase() + user.role.slice(1))
        expect(container.textContent).toContain(user.status.charAt(0).toUpperCase() + user.status.slice(1))

        return true
      }),
      { numRuns: 100 }
    )
  })
})
